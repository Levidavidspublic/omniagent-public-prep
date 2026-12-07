# Deploying the web app

## Hostinger Node.js hosting

Next.js embeds every `NEXT_PUBLIC_` value at build time. Configure the public InsForge URL, anon key, backend selector, Google flag, and any other public variables in the build environment **before** building. Keep server-only secrets in Hostinger runtime settings. Rebuild and re-upload whenever a public value changes.

Use the repository-pinned pnpm version and build the web workspace from the repository root:

```sh
corepack enable
pnpm install --frozen-lockfile
NEXT_STANDALONE=true pnpm build:hostinger
```

Upload the contents of `apps/web/.next/standalone`, then copy `apps/web/.next/static` into
`apps/web/.next/standalone/apps/web/.next/static` and `apps/web/public` into
`apps/web/.next/standalone/apps/web/public`. Start the resulting server from the standalone
directory:

```sh
HOSTNAME=0.0.0.0 PORT=3000 node apps/web/server.js
```

Configure every runtime variable through Hostinger's environment settings; never place values in
the repository. Register the exact `INSFORGE_OAUTH_REDIRECT_URL` with InsForge before enabling
`NEXT_PUBLIC_INSFORGE_GOOGLE_ENABLED=true`. The full variable-name inventory is in
`apps/web/.env.example`.

Set `OMNI_PRODUCTION_HOSTS` to a comma-separated list of any additional bare hostnames that serve
production (for example, a provider-owned Hostinger hostname). These hosts are added to the
built-in production domains rather than replacing them. Requests on every production host use the
same fail-closed invite checks for middleware, sessions, application surfaces, OAuth callbacks, and
payments.


### Prebuilt bundle and archive

With the same build-time settings, run the assembler from the repository root:

```sh
bun scripts/build-standalone.ts
```

The assembler runs the pnpm Hostinger build and stages `dist/hostinger/` and
`dist/hostinger.tgz`. The archive contains the `hostinger` folder. Choose
Hostinger's Other application type with Node.js 24 and entry file `server.js`.
Set the application root to the archive's `hostinger` folder, or upload the
contents of `dist/hostinger/` directly to the application root. The assembler
copies the public and static assets into the bundle. Move the previous
bundle and archive before rebuilding to the same path.
