# OmniAgent loader: Convex export to InsForge

`omniagent-loader.ts` reads a Convex export of the OmniAgent deployment and writes SQL files that load it into the InsForge schema in `migrations/`. It only writes files. It never connects to InsForge or Convex, and it prints counts, never emails or names.

## What it maps

| Convex table | InsForge target | Rule |
|---|---|---|
| `users` | `public.insforge_profiles` | `display_name` = trimmed `fullName`, `created_at` = `createdAt` (else `_creationTime`), `deleted_at` = `updatedAt` when `isActive` is false. `owner_id` = the `auth.users.id` whose lowercased email matches and whose `email_verified` is true. |
| `authAccounts`, `authSessions`, `authRefreshTokens`, `authVerificationCodes`, `authVerifiers`, `authRateLimits` | none | Counted only. Their contents are never parsed or copied: they hold password hashes, tokens and codes. |
| `_components/*`, `_storage` | none | Counted only. |
| any other table | none | The export is refused. |

A user is rejected, and counted by reason in `report.json`, when the email is missing (`email_missing`), not verified (`email_unverified`), shared with another Convex user after lowercasing (`duplicate_email`, every copy), when `fullName` is empty (`display_name_missing`) or longer than 80 characters (`display_name_too_long`), or when the row is malformed (`invalid_document`, `invalid_text`, `invalid_timestamp`).

A profile is only attached to an InsForge account that already exists. Convex users with no verified InsForge account yet are left out of that run. Every chunk ends in `ON CONFLICT (owner_id) DO NOTHING`, so the same files can be applied again later to attach users who have signed up since, and an existing profile is never overwritten.

## Run it

```
bun scripts/convex-import/omniagent-loader.ts --export <export folder or .zip> --out <new folder outside the repo>
```

The output folder is created with mode 700 and holds:

- `load-00001.sql`, `load-00002.sql`, …: one `INSERT … SELECT` each, at most 150 KB.
- `counts.sql`: row counts of `auth.users` and `public.insforge_profiles` (all and visible).
- `report.json`: source rows per Convex table, mapped, rejected and skipped counts, and the chunk list.

The SQL files contain email addresses. Keep the folder outside the repository and never paste the files.

## Apply it (Grok Bot, after Amit's OK)

1. Apply `migrations/20261126184051_insforge_profiles.sql` to the target project if it is not there yet.
2. Run `counts.sql` and keep the output (before).
3. Run each `load-*.sql` in order, one call per file, through the key-safe `insforge-admin` `runSql` tool.
4. Run `counts.sql` again (after). The rise in `public.insforge_profiles` is at most `mapped.insforge_profiles` in `report.json`.

## Check it locally

```
bun test scripts/convex-import/
```

To apply a generated load to a disposable local Postgres, write a fixture that includes the profiles migration, adds `email text UNIQUE` and `email_verified boolean` to the harness's `auth.users` (the columns InsForge's `auth.users` has), seeds synthetic accounts, and includes `counts.sql` and the `load-*.sql` files. Then run `bash tests/insforge/run-rls.sh <fixture>.sql`.
