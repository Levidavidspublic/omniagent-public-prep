#!/usr/bin/env bash
set -euo pipefail
umask 077

if (( $# != 1 )) || [[ ! -f $1 || $1 != *.sql ]]; then
  printf 'Usage: %s <trusted local SQL fixture>\n' "${0##*/}" >&2
  exit 2
fi

for name in PGHOST PGHOSTADDR PGPORT PGDATA PGDATABASE PGSERVICE PGSERVICEFILE DATABASE_URL; do
  if [[ -v $name ]]; then
    printf 'Refusing PostgreSQL target override: %s\n' "$name" >&2
    exit 2
  fi
done

local_env=(env -i "PATH=$PATH" "LD_LIBRARY_PATH=${LD_LIBRARY_PATH:-}" LC_ALL=C)
for tool in initdb pg_ctl postgres psql; do
  if ! command -v "$tool" >/dev/null; then
    printf 'Missing local PostgreSQL tool: %s\n' "$tool" >&2
    exit 2
  fi
done

fixtures=$(cd -- "$(dirname -- "${BASH_SOURCE[0]}")" && pwd -P)
scratch=$(cd -- "${TMPDIR:-/tmp}" && pwd -P)
if [[ $scratch == *"'"* || $scratch == *$'\n'* ]]; then
  printf 'Use a PostgreSQL scratch directory without quotes or newlines.\n' >&2
  exit 2
fi
run=$(mktemp -d "$scratch/omni-rls.XXXXXXXX")
socket=$run/socket
data=$run/data
port=55433

finish() {
  local rc=$?
  if [[ -f $data/postmaster.pid ]] &&
    ! "${local_env[@]}" pg_ctl -D "$data" -m fast -w -t 15 stop; then
    printf 'Could not stop the disposable cluster at %s.\n' "$data" >&2
    exit 1
  fi
  if ! mkdir -p -- "$scratch/_to_delete" || ! mv -- "$run" "$scratch/_to_delete/"; then
    printf 'Could not archive the disposable cluster at %s.\n' "$run" >&2
    exit 1
  fi
  exit "$rc"
}
trap finish EXIT
trap 'exit 130' INT
trap 'exit 143' TERM

mkdir -- "$socket"
"${local_env[@]}" postgres --version
"${local_env[@]}" initdb -D "$data" --username=postgres --auth-local=trust --auth-host=reject --no-locale >"$run/initdb.log" 2>&1
"${local_env[@]}" pg_ctl -D "$data" -l "$run/postgres.log" -w -t 15 \
  -o "-h '' -k '$socket' -p $port -c unix_socket_permissions=0700" start
"${local_env[@]}" psql -X -w -q -v ON_ERROR_STOP=1 -h "$socket" -p "$port" \
  -U postgres -d postgres -f "$fixtures/auth-fixture.sql" -f "$1"
