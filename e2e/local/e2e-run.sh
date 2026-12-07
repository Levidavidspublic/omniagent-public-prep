#!/usr/bin/env bash
set -u

if (( $# < 2 || $# > 3 )) || [[ -z "$1" || -z "$2" ]]; then
  echo 'Usage: e2e-run.sh <sha> <outdir> [done-command]' >&2
  exit 1
fi

sha=$1
out=$2
done_command=${3:-}
main=${OMNI_MAIN:-/workspaces/omniagent}
work_dir=${OMNI_E2E_DIR:-/workspaces/e2e-omniagent}
port=${OMNI_E2E_PORT:-13400}
base_url="http://127.0.0.1:$port"
browsers=${PLAYWRIGHT_BROWSERS_PATH:-/workspaces/.ms-playwright}
script_dir=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P) || exit 1
mkdir -p -- "$out" "$work_dir" || exit 1
out=$(cd -- "$out" && pwd -P) || exit 1
work_dir=$(cd -- "$work_dir" && pwd -P) || exit 1
wt="$work_dir/wt"
web="$wt/apps/web"
preview="$wt/e2e/preview"

# Each run owns the cached worktree until its server and summary are finished.
exec 9>"$work_dir/run.lock" || exit 1
flock 9 || exit 1
for result in harness.log web.log done.log done.rc pw.json pw.err pw.rc; do
  : > "$out/$result" || exit 1
done

# Pass only the environment needed to find tools and local caches. In particular,
# neither the app nor Playwright should inherit provider or preview credentials.
local_env=(env -i "PATH=$PATH" "HOME=${HOME:-}" NEXT_TELEMETRY_DISABLED=1)
start=$SECONDS
step=checkout
web_pid=

finish() {
  local rc=$? stop_deadline
  trap - EXIT
  trap '' INT TERM
  if [[ -n "$web_pid" ]]; then
    kill -TERM -- "-$web_pid" 2>/dev/null || kill -TERM "$web_pid" 2>/dev/null || true
    stop_deadline=$((SECONDS + 2))
    while (( SECONDS < stop_deadline )) && kill -0 -- "-$web_pid" 2>/dev/null; do
      sleep 0.1
    done
    kill -KILL -- "-$web_pid" 2>/dev/null || true
    wait "$web_pid" 2>/dev/null || true
  fi
  if ! "${local_env[@]}" node "$script_dir/summarize.mjs" "$out" "$step" "$((SECONDS - start))" "$sha"; then
    (( rc != 0 )) || rc=1
  fi
  exit "$rc"
}

fail() {
  local rc=$1
  shift
  printf '%s\n' "$*" | tee -a "$out/harness.log" >&2
  exit "$rc"
}

trap finish EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

commit=$(git -C "$main" rev-parse --verify --end-of-options "$sha^{commit}" 2>> "$out/harness.log") ||
  fail 2 "Could not resolve the commit in $main."
sha=$commit
if [[ -e "$wt/.git" ]]; then
  main_git=$(git -C "$main" rev-parse --path-format=absolute --git-common-dir) || exit 2
  wt_git=$(git -C "$wt" rev-parse --path-format=absolute --git-common-dir) || exit 2
  wt_root=$(git -C "$wt" rev-parse --show-toplevel) || exit 2
  if [[ "$main_git" != "$wt_git" || "$wt_root" != "$wt" ]] || git -C "$wt" symbolic-ref --quiet HEAD; then
    fail 2 "Expected a dedicated detached worktree at $wt."
  fi
  changes=$(git -C "$wt" status --porcelain) || exit 2
  [[ -z "$changes" ]] || fail 2 "The cached worktree has local changes at $wt."
  git -C "$wt" checkout --quiet --detach "$sha" >> "$out/harness.log" 2>&1 || exit 2
else
  git -C "$main" worktree add --quiet --detach "$wt" "$sha" >> "$out/harness.log" 2>&1 || exit 2
fi

for dir in "$wt" "$web" "$preview"; do
  for env_file in .env{,.local,.development,.development.local,.production,.production.local,.test,.test.local}; do
    if [[ -e "$dir/$env_file" || -L "$dir/$env_file" ]]; then
      fail 2 "Found $env_file in $dir. Use a worktree without local environment files."
    fi
  done
done

step=pnpm_install
lock=$(sha256sum < "$wt/pnpm-lock.yaml") || exit 3
if [[ ! -x "$web/node_modules/.bin/next" || $(cat "$work_dir/workspace.sha" 2>/dev/null) != "$lock" ]]; then
  : > "$work_dir/workspace.sha" || exit 3
  (cd -- "$wt" && "${local_env[@]}" CI=1 pnpm install --frozen-lockfile --offline) > "$out/pnpm-install.log" 2>&1 ||
    fail 3 'Workspace install failed. See pnpm-install.log.'
  printf '%s\n' "$lock" > "$work_dir/workspace.sha" || exit 3
fi

step=web_start
[[ "$port" =~ ^[1-9][0-9]{0,4}$ ]] && (( port <= 65535 )) || fail 5 'Invalid OMNI_E2E_PORT.'
probe=(curl --disable --noproxy '*' --silent --max-time 1 --output /dev/null)
if "${probe[@]}" "$base_url/"; then
  fail 5 "A server already answers at $base_url."
fi
(
  cd -- "$web" || exit 5
  exec setsid "${local_env[@]}" NEXT_PUBLIC_CONVEX_URL=http://127.0.0.1:1 \
    pnpm exec next dev --hostname 127.0.0.1 --port "$port"
) > "$out/web.log" 2>&1 9>&- &
web_pid=$!
deadline=$((SECONDS + 180))
while ! "${probe[@]}" --fail "$base_url/"; do
  if (( SECONDS >= deadline )) || ! kill -0 "$web_pid" 2>/dev/null; then
    fail 5 "Next did not start at $base_url. See web.log."
  fi
  sleep 1
done

if [[ -n "$done_command" ]]; then
  step=done_check
  (cd -- "$wt" && "${local_env[@]}" CI=1 bash -c "$done_command") > "$out/done.log" 2>&1
  printf '%s\n' "$?" > "$out/done.rc" || exit 1
fi

step=playwright_install
preview_inputs=(package.json)
preview_install=(--no-lockfile)
if [[ -f "$preview/pnpm-lock.yaml" ]]; then
  preview_inputs+=(pnpm-lock.yaml)
  preview_install=(--frozen-lockfile)
fi
lock=$(cd -- "$preview" && sha256sum -- "${preview_inputs[@]}") || exit 3
if [[ ! -x "$preview/node_modules/.bin/playwright" || $(cat "$work_dir/preview.sha" 2>/dev/null) != "$lock" ]]; then
  : > "$work_dir/preview.sha" || exit 3
  (cd -- "$preview" && "${local_env[@]}" CI=1 pnpm install --ignore-workspace --offline "${preview_install[@]}") \
    > "$out/playwright-install.log" 2>&1 || fail 3 'Playwright install failed. See playwright-install.log.'
  printf '%s\n' "$lock" > "$work_dir/preview.sha" || exit 3
fi

step=playwright
(cd -- "$preview" && "${local_env[@]}" CI=1 PLAYWRIGHT_BASE_URL="$base_url" \
  PLAYWRIGHT_BROWSERS_PATH="$browsers" pnpm exec playwright test --reporter=json) \
  > "$out/pw.json" 2> "$out/pw.err"
printf '%s\n' "$?" > "$out/pw.rc" || exit 1
step=finished
