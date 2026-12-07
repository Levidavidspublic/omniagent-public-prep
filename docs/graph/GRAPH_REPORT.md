# Graph Report - omniagent  (2026-10-28)

## Corpus Check
- 305 files · ~78,577 words
- Verdict: corpus is large enough that graph structure adds value.
- Unclassified: 21 file(s) not represented in the graph (top: (none) 7, .example 4, .css 3)

## Summary
- 1495 nodes · 2058 edges · 145 communities (100 shown, 45 thin omitted)
- Extraction: 94% EXTRACTED · 5% INFERRED · 0% AMBIGUOUS · INFERRED: 112 edges (avg confidence: 0.85)
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f734827`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

The wiki index is an older snapshot (1259 nodes, 112 communities). This report is the later snapshot. Do not treat the two counts as one.

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17
- Community 18
- Community 19
- Community 20
- Community 21
- Community 22
- Community 23
- Community 24
- Community 25
- Community 26
- Community 27
- Community 28
- Community 29
- Community 30
- Community 31
- Community 32
- Community 33
- Community 34
- Community 35
- Community 36
- Community 37
- Community 38
- Community 39
- Community 40
- Community 41
- Community 42
- Community 43
- Community 44
- Community 45
- Community 46
- Community 47
- Community 48
- Community 49
- Community 50
- Community 51
- Community 52
- Community 53
- Community 54
- Community 55
- Community 56
- Community 57
- Community 58
- Community 59
- Community 60
- Community 61
- Community 62
- Community 63
- Community 64
- Community 65
- Community 66
- Community 67
- Community 68
- Community 69
- Community 70
- Community 71
- Community 72
- Community 73
- Community 74
- Community 75
- Community 76
- Community 77
- Community 78
- Community 79
- Community 80
- Community 81
- Community 82
- Community 83
- Community 84
- Community 85
- Community 86
- Community 87
- Community 88
- Community 89
- Community 90
- Community 91
- Community 92
- Community 93
- Community 94
- Community 95
- Community 96
- Community 97
- Community 98
- Community 99
- Community 100
- Community 101
- Community 102
- Community 103
- Community 106
- Community 107
- Community 108
- Community 109
- Community 110
- Community 111
- Community 112
- Community 113
- Community 114
- Community 115
- Community 116
- Community 117
- Community 118
- Community 119
- Community 120
- Community 121
- Community 122
- Community 123
- Community 124
- Community 125
- Community 126
- Community 127
- Community 128
- Community 129
- Community 130
- Community 131
- Community 134
- Community 135
- Community 136
- Community 137
- Community 138
- Community 139
- Community 140

## God Nodes (most connected - your core abstractions)
1. `react-native` - 23 edges
2. `cn()` - 23 edges
3. `OmniAgent PRD` - 18 edges
4. `env` - 17 edges
5. `expo` - 17 edges
6. `correctness` - 17 edges
7. `compilerOptions` - 17 edges
8. `compilerOptions` - 16 edges
9. `correctness` - 16 edges
10. `scripts` - 16 edges

## Surprising Connections (you probably didn't know these)
- `pnpm-Only Constraint` --conceptually_related_to--> `Decision D-D: Bun Only`  [AMBIGUOUS]
  README.md → docs/PRD.md
- `Decision D-J: Agents Work Only From Tickets` --conceptually_related_to--> `Ticket-Driven Factory Workflow`  [INFERRED]
  docs/PRD.md → AGENTS.md
- `Auto-Merge Off` --conceptually_related_to--> `Git, Tickets and CI Rules`  [INFERRED]
  factory/SLOTS.md → HARD_RULES.md
- `Rule 1.4 Merge Statement` --conceptually_related_to--> `Git, Tickets and CI Rules`  [INFERRED]
  .github/pull_request_template.md → HARD_RULES.md
- `Source Template Facts` --conceptually_related_to--> `Current Template Tree`  [INFERRED]
  BUILD-NOTES.md → docs/TEMPLATE_STATE.md

## Import Cycles
- None detected.

## Hyperedges (group relationships)
- **Six-Document Set** — docs_prd, docs_trd, docs_app_flow, docs_ui_brief, docs_backend_schema, docs_roadmap [EXTRACTED 1.00]
- **Factory Operating Rules** — agents_factory_workflow, hard_rules_git_ticket_ci, factory_slots_slot_table, docs_prd_decision_flow [INFERRED 0.85]
- **V1 Magic-Link Chat Path** — docs_prd_weekend_goals, docs_roadmap_weekend_v1_chain, docs_app_flow_shared_flow, docs_trd_chat_pipeline, docs_backend_schema_planned_chat_tables [INFERRED 0.85]

## Communities (145 total, 45 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.05
Nodes (44): noSvgWithoutTitle, noForEach, noConstantCondition, noConstAssign, noEmptyCharacterClassInRegex, noEmptyPattern, noInnerDeclarations, noInvalidConstructorSuper (+36 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (29): args, loaderPath, path, { pathToFileURL }, proc, { spawn }, resolve(), checkFile() (+21 more)

### Community 2 - "Community 2"
Cohesion: 0.05
Nodes (39): Understand Anything Skill, .ua Knowledge Graph Artifact, Graph Constraints, Understand Anything Skill, Template State, Graphify CI Artifact, Intended OmniAgent Layout, Knowledge Graph Table (+31 more)

### Community 3 - "Community 3"
Cohesion: 0.05
Nodes (39): concurrency, cancel-in-progress, group, name, runs-on, steps, timeout-minutes, CI (+31 more)

### Community 4 - "Community 4"
Cohesion: 0.05
Nodes (36): backgroundColor, foregroundImage, adaptiveIcon, edgeToEdgeEnabled, backgroundColor, translucent, typedRoutes, expo (+28 more)

### Community 5 - "Community 5"
Cohesion: 0.06
Nodes (33): source, assist, actions, enabled, css, parser, files, ignoreUnknown (+25 more)

### Community 6 - "Community 6"
Cohesion: 0.15
Nodes (24): CONFIG_LABEL, GUARDED, GUARDED_AUTHORS, judge(), labelApproval(), main(), PKG_KEYS, pkgGuarded() (+16 more)

### Community 7 - "Community 7"
Cohesion: 0.09
Nodes (30): devDependencies, autoprefixer@^10.4.22, @biomejs/biome@2.3.8, eslint@^9.39.2, eslint-plugin-tailwind-canonical-classes@^1.0.8, postcss@^8.5.6, tailwindcss@^4.1.18, @tailwindcss/postcss@^4.1.18 (+22 more)

### Community 8 - "Community 8"
Cohesion: 0.06
Nodes (30): concurrency, cancel-in-progress, group, if, name, runs-on, steps, timeout-minutes (+22 more)

### Community 9 - "Community 9"
Cohesion: 0.07
Nodes (29): if, permissions, runs-on, steps, timeout-minutes, types, types, jobs (+21 more)

### Community 10 - "Community 10"
Cohesion: 0.07
Nodes (29): concurrency, cancel-in-progress, group, name, runs-on, steps, timeout-minutes, GH_TOKEN (+21 more)

### Community 11 - "Community 11"
Cohesion: 0.07
Nodes (28): concurrency, cancel-in-progress, group, GH_TOKEN, PR_NUMBER, jobs, scope-guard, name (+20 more)

### Community 12 - "Community 12"
Cohesion: 0.10
Nodes (25): dependencies, next@15.5.7, react@19.2.3, react-dom@19.2.3, devDependencies, @types/node@^20.19.27, @types/react@^19.2.7, @types/react-dom@^19.2.3 (+17 more)

### Community 13 - "Community 13"
Cohesion: 0.19
Nodes (20): DebugRow(), Navbar(), PaywallModal(), SignInModal(), SignInModalProps, SignUpModal(), SignUpModalProps, DialogContent (+12 more)

### Community 14 - "Community 14"
Cohesion: 0.18
Nodes (14): ContactPage(), Button, ButtonProps, buttonVariants, Card, CardContent, CardDescription, CardFooter (+6 more)

### Community 15 - "Community 15"
Cohesion: 0.09
Nodes (23): dependencies, convex@^1.31.0, @convex-dev/auth@^0.0.90, devDependencies, typescript@^5.9.3, exports, ./convex/_generated/api, ./convex/_generated/api.js (+15 more)

### Community 16 - "Community 16"
Cohesion: 0.15
Nodes (9): SignInScreen(), PreviewModeBanner(), PreviewModeBannerProps, styles, Screen, styles, lucide-react-native, react-native (+1 more)

### Community 17 - "Community 17"
Cohesion: 0.13
Nodes (21): devDependencies, @biomejs/biome@2.2.6, chalk@^5.3.0, react-test-renderer@19.1.0, tailwindcss@^3.4.19, @types/bun@1.4.2, @types/react@~19.1.17, typescript@~5.9.3 (+13 more)

### Community 18 - "Community 18"
Cohesion: 0.09
Nodes (22): dependencies, @app/backend@workspace:*, @convex-dev/auth@^0.0.90, lucide-react@^0.546.0, next@15.5.7, @radix-ui/react-accordion@^1.2.12, @radix-ui/react-icons@^1.3.2, @radix-ui/react-label@^2.1.8 (+14 more)

### Community 19 - "Community 19"
Cohesion: 0.16
Nodes (12): AuthenticatedLayout(), DebugButton(), DebugRow(), SettingsScreen(), APP_ENV, AppEnv, IS_DEV_MODE, MOCK_PAYMENTS (+4 more)

### Community 20 - "Community 20"
Cohesion: 0.10
Nodes (21): dependencies, class-variance-authority@^0.7.1, compression@^1.8.1, convex@^1.31.0, @expo/cli@^54.0.22, expo-constants@~18.0.13, expo-router@~6.0.19, @expo/vector-icons@^15.0.3 (+13 more)

### Community 21 - "Community 21"
Cohesion: 0.11
Nodes (20): Three-Attempt Stop Rule, Quiet Hours 22:00-09:00, Who Sees What Matrix, Corbin Cursor Workflow, Banned Providers, OmniAgent TRD, Code Agent Lanes, Environment Variable Names (+12 more)

### Community 22 - "Community 22"
Cohesion: 0.14
Nodes (11): Page2(), Page3(), PremiumGate(), PremiumGateProps, api, components, internal, DataModel (+3 more)

### Community 23 - "Community 23"
Cohesion: 0.10
Nodes (19): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+11 more)

### Community 24 - "Community 24"
Cohesion: 0.11
Nodes (18): compilerOptions, allowJs, esModuleInterop, incremental, isolatedModules, jsx, lib, module (+10 more)

### Community 25 - "Community 25"
Cohesion: 0.11
Nodes (9): config, { getDefaultConfig }, Module, path, { withNativeWind }, workspaceRoot, nextConfig, backendDir (+1 more)

### Community 26 - "Community 26"
Cohesion: 0.12
Nodes (18): Mid-Tier Code Model Rule, users.ts Function State, Ras Mic Skills Repo, OmniAgent PRD, Decision D-D: Bun Only, Decision D-F: Mid-Tier Code Models, Decision D-E: integration to preview to master, Decision D-J: Agents Work Only From Tickets (+10 more)

### Community 27 - "Community 27"
Cohesion: 0.20
Nodes (9): FEATURES, PaywallScreen(), SignUpScreen(), WebViewModal(), WebViewModalProps, PRIVACY_URL, TERMS_URL, tw (+1 more)

### Community 28 - "Community 28"
Cohesion: 0.14
Nodes (15): action, httpAction, internalAction, internalMutation, internalQuery, mutation, query, createOrUpdateUser (+7 more)

### Community 29 - "Community 29"
Cohesion: 0.15
Nodes (7): nextConfig, metadata, RootLayout(), Footer(), convex, Providers(), ProvidersProps

### Community 30 - "Community 30"
Cohesion: 0.19
Nodes (14): isRunningInExpoGo(), mapPackageType(), PackageInfo, PREVIEW_PACKAGES, RevenueCatContext, RevenueCatContextType, RevenueCatProvider(), initialize() (+6 more)

### Community 31 - "Community 31"
Cohesion: 0.12
Nodes (16): noConstantCondition, noConstAssign, noEmptyCharacterClassInRegex, noEmptyPattern, noInnerDeclarations, noInvalidConstructorSuper, noInvalidUseBeforeDeclaration, noPrecisionLoss (+8 more)

### Community 32 - "Community 32"
Cohesion: 0.12
Nodes (16): scripts, build, build:landing, build:web, dev, dev:backend, dev:landing, dev:mobile (+8 more)

### Community 33 - "Community 33"
Cohesion: 0.12
Nodes (15): compilerOptions, allowJs, allowSyntheticDefaultImports, forceConsistentCasingInFileNames, isolatedModules, jsx, lib, module (+7 more)

### Community 34 - "Community 34"
Cohesion: 0.18
Nodes (15): Software Factory Agent Instructions, Eleven-Field Ticket, Ticket-Driven Factory Workflow, Manual Run Ticket Flow, Read-First Session Checklist, Factory Report Format, Factory References, Agent Loop Five Parts (+7 more)

### Community 35 - "Community 35"
Cohesion: 0.16
Nodes (15): Merchant of Record Strategy, PRD Open Items O1-O10, Paid and Public Conditions P1-P6, UNKNOWNs, MT-STOP Seeded Stop Ticket, Spice Open Unknowns, UNKNOWNs Become needs-amit, Week-0 Unknown Extras (+7 more)

### Community 36 - "Community 36"
Cohesion: 0.15
Nodes (14): Council AI Integration Plan, Council AI Integration Plan, Memory Sectors and Salience, AI Key Setup in Plan, Supabase to Convex Migration, Beta Cap Flow, OmniAgent Backend Schema, ER Diagram (+6 more)

### Community 37 - "Community 37"
Cohesion: 0.14
Nodes (13): aliases, components, utils, rsc, $schema, style, tailwind, baseColor (+5 more)

### Community 38 - "Community 38"
Cohesion: 0.18
Nodes (11): FEATURES_FREE, FEATURES_PAID, getPolarProductId(), PaywallModalProps, PaywallPlanId, PlanCard(), PlanCardProps, PLAN_DISPLAY (+3 more)

### Community 39 - "Community 39"
Cohesion: 0.14
Nodes (14): Shared V1 Flow, Factory Ledger, Factory Run Ledger, Week-0 Scaffold Run, Decision D-I: Convex and Vercel Only, Weekend Goals B1-B6, OmniAgent Roadmap, After-V1 Scope (+6 more)

### Community 40 - "Community 40"
Cohesion: 0.15
Nodes (12): Factory Gates G1-G3, concurrency, cancel-in-progress, group, name, permissions, contents, branches (+4 more)

### Community 41 - "Community 41"
Cohesion: 0.15
Nodes (13): BODY, CURSOR_API_KEY, CURSOR_MODEL_ID, GH_TOKEN, ISSUE, LABELS_JSON, LANE, MAX_PER_LANE (+5 more)

### Community 42 - "Community 42"
Cohesion: 0.15
Nodes (13): dependsOn, outputs, cache, persistent, cache, dependsOn, tasks, build (+5 more)

### Community 43 - "Community 43"
Cohesion: 0.21
Nodes (7): convex, convexUrl, RootLayout(), secureStorage, bootstrapRTL(), getConvexUrl(), expo-constants

### Community 44 - "Community 44"
Cohesion: 0.20
Nodes (11): devDependencies, turbo@^2.5.4, typescript@^5.9.3, engines, node, pnpm, typescript, name (+3 more)

### Community 45 - "Community 45"
Cohesion: 0.18
Nodes (11): suspicious, noAsyncPromiseExecutor, noCatchAssign, noConsole, noDoubleEquals, noDuplicateObjectKeys, noMisleadingCharacterClass, noPrototypeBuiltins (+3 more)

### Community 46 - "Community 46"
Cohesion: 0.22
Nodes (9): APP_IS_RTL, getFlexDirection(), getTextAlign(), iconTransform, isExpoGo, needsExplicitRTL(), position, rtl (+1 more)

### Community 47 - "Community 47"
Cohesion: 0.18
Nodes (11): scripts, android, check, dev, format, ios, lint, postinstall (+3 more)

### Community 48 - "Community 48"
Cohesion: 0.20
Nodes (11): Template Connections, Template Connection Setup, Template Copy Checklist, Template Copy Checklist Steps, Current Template Tree, Repo Stack Facts, Monorepo Template Agent Entry, Template Hard Constraints (+3 more)

### Community 49 - "Community 49"
Cohesion: 0.22
Nodes (11): OmniAgent App Flow, 18+ Acknowledgement Checkbox, Chat Turn Flow, Flow Diagram, Screen States, Spice Click Paths, Work Click Paths, Planned Chat Tables (+3 more)

### Community 50 - "Community 50"
Cohesion: 0.20
Nodes (8): description, devDependencies, @playwright/test@1.63.0, name, private, scripts, test, @playwright/test

### Community 51 - "Community 51"
Cohesion: 0.18
Nodes (10): if, needs, runs-on, timeout-minutes, types, jobs, claude, name (+2 more)

### Community 52 - "Community 52"
Cohesion: 0.20
Nodes (9): files, ignoreUnknown, includes, overrides, $schema, vcs, clientKind, enabled (+1 more)

### Community 53 - "Community 53"
Cohesion: 0.20
Nodes (10): linter, enabled, rules, noAccumulatingSpread, performance, recommended, style, noImplicitBoolean (+2 more)

### Community 54 - "Community 54"
Cohesion: 0.20
Nodes (10): scripts, build, check, check:fix, dev, format, lint, start (+2 more)

### Community 55 - "Community 55"
Cohesion: 0.27
Nodes (7): Actual Convex Tables, auth, isAuthenticated, signIn, signOut, store, http

### Community 56 - "Community 56"
Cohesion: 0.29
Nodes (10): steps, steps, steps, NEEDS, NEXT_PUBLIC_CONVEX_URL, steps, env, name (+2 more)

### Community 57 - "Community 57"
Cohesion: 0.36
Nodes (10): steps, steps, steps, steps, steps, id, if, name (+2 more)

### Community 58 - "Community 58"
Cohesion: 0.20
Nodes (10): cancel-in-progress, group, route, lane, concurrency, if, needs, outputs (+2 more)

### Community 59 - "Community 59"
Cohesion: 0.22
Nodes (9): Three-File Scope Rule, Claude Lane Notes, Claude Enforcement Settings, One Editing Subagent per Ticket, Enforcement Checklist, Pull Request Template, HARD_RULES PR Checklist, Rule 1.4 Merge Statement (+1 more)

### Community 60 - "Community 60"
Cohesion: 0.22
Nodes (9): Secrets by Name Only, Z-Image-Turbo Default, Decision D-G: Together AI Allowed, Providers, Provider Secrets Rule, Spice Media Lanes, Together AI Allowed, Work Lanes (+1 more)

### Community 61 - "Community 61"
Cohesion: 0.22
Nodes (9): Mobile Debugging Callout, Debugging as Learning, Mobile Debugging Workflow, Build Notes, Mobile Modules Not Merged, Bootstrap Must-Run Steps, Source Template Facts, Mobile-Only Convex Modules (+1 more)

### Community 62 - "Community 62"
Cohesion: 0.22
Nodes (8): compilerOptions, paths, strict, strictNullChecks, exclude, extends, include, expo/tsconfig.base

### Community 63 - "Community 63"
Cohesion: 0.22
Nodes (9): Template Conformance, CI Check Names, Template Conformance Seam, Multi-App Naming Amendment, Provider Seam, Per-Shell Adapters, Shared Text Lanes, Three Products, One Repo (+1 more)

### Community 64 - "Community 64"
Cohesion: 0.25
Nodes (9): Work Part, OmniAgent Vision, Anti-Personas, Canonical Positioning Line, Provider Placeholder Vision, Work Vision, Provider / Infra Placeholder, Three Products, One Backend (+1 more)

### Community 65 - "Community 65"
Cohesion: 0.22
Nodes (9): name, runs-on, steps, timeout-minutes, ci-lint, with, cache, node-version (+1 more)

### Community 66 - "Community 66"
Cohesion: 0.25
Nodes (9): permissions, permissions, permissions, permissions, actions, contents, id-token, issues (+1 more)

### Community 67 - "Community 67"
Cohesion: 0.32
Nodes (6): Text(), TextProps, ThemeProps, useThemeColor(), View(), ViewProps

### Community 68 - "Community 68"
Cohesion: 0.25
Nodes (8): name, runs-on, timeout-minutes, jobs, ci-typecheck, lint, name, runs-on

### Community 69 - "Community 69"
Cohesion: 0.38
Nodes (6): checkDependency(), CheckResult, dependencies, Dependency, main(), printResults()

### Community 70 - "Community 70"
Cohesion: 0.29
Nodes (6): config, isPublicRoute, Magic Link Sign-In Flow, Decision D-B: Magic Link Only, Magic Link Sign-In Lane, Magic Link Only Decision

### Community 71 - "Community 71"
Cohesion: 0.33
Nodes (7): Billing, Credits With No Overage, Spice Tier Economics, Work Tier Economics, Spice Part, Spice Vision, Spice Companion Product

### Community 72 - "Community 72"
Cohesion: 0.33
Nodes (7): Decision D-H: Legal Pages EN and HE, OmniAgent UI Brief, Accessibility Rules, shadcn Component Map, Content Rules, Design System, Design Tokens Placeholder

### Community 73 - "Community 73"
Cohesion: 0.29
Nodes (7): quiet, quiet, if, outputs, permissions, runs-on, timeout-minutes

### Community 74 - "Community 74"
Cohesion: 0.29
Nodes (5): ActionCtx, DatabaseReader, DatabaseWriter, MutationCtx, QueryCtx

### Community 75 - "Community 75"
Cohesion: 0.33
Nodes (5): buildCommand, framework, installCommand, outputDirectory, $schema

### Community 76 - "Community 76"
Cohesion: 0.33
Nodes (6): 30 Percent Net Floor, Safety Rules, OmniAgent Hard Rules, Thirty Percent Net Floor, Legal Minimum Blocklist, Convex Schema Rules

### Community 77 - "Community 77"
Cohesion: 0.33
Nodes (6): with, claude_args, claude_code_oauth_token, fetch-depth, prompt, ref

### Community 78 - "Community 78"
Cohesion: 0.40
Nodes (5): formatter, enabled, indentStyle, indentWidth, lineWidth

### Community 79 - "Community 79"
Cohesion: 0.40
Nodes (5): quoteStyle, trailingCommas, javascript, formatter, globals

### Community 80 - "Community 80"
Cohesion: 0.40
Nodes (4): DialogContentProps, DialogDescription, DialogFooter(), DialogOverlay

### Community 81 - "Community 81"
Cohesion: 0.40
Nodes (4): buildCommand, framework, installCommand, $schema

### Community 82 - "Community 82"
Cohesion: 0.40
Nodes (5): API Contracts, API Contract Per Batch, Factory Tickets, Config-Only Ticket PRs, Ticket Folders Per Batch

### Community 83 - "Community 83"
Cohesion: 0.40
Nodes (3): Decided vs Actual Stack Table, packages, $schema

### Community 84 - "Community 84"
Cohesion: 0.40
Nodes (5): if, name, needs, runs-on, ci

### Community 85 - "Community 85"
Cohesion: 0.40
Nodes (5): name, runs-on, steps, timeout-minutes, ci-test

### Community 86 - "Community 86"
Cohesion: 0.40
Nodes (5): if, needs, runs-on, timeout-minutes, codex

### Community 87 - "Community 87"
Cohesion: 0.40
Nodes (5): if, needs, runs-on, timeout-minutes, cursor

### Community 88 - "Community 88"
Cohesion: 0.40
Nodes (4): buildCommand, framework, installCommand, $schema

### Community 90 - "Community 90"
Cohesion: 0.50
Nodes (4): source, assist, actions, organizeImports

### Community 91 - "Community 91"
Cohesion: 0.33
Nodes (4): expo-font@~14.0.10, react-native-web@^0.21.2, expo-font, react-native-web

### Community 92 - "Community 92"
Cohesion: 0.50
Nodes (3): GET, @polar-sh/nextjs@^0.9.1, @polar-sh/nextjs

### Community 93 - "Community 93"
Cohesion: 0.50
Nodes (4): Wiki Home, Wiki Home, Wiki Page Index, Factory Doc Links

### Community 94 - "Community 94"
Cohesion: 0.50
Nodes (4): name, runs-on, timeout-minutes, ci-build

### Community 95 - "Community 95"
Cohesion: 0.50
Nodes (4): name, runs-on, steps, e2e

### Community 96 - "Community 96"
Cohesion: 0.50
Nodes (4): notices, name, runs-on, steps

### Community 97 - "Community 97"
Cohesion: 0.50
Nodes (4): scan, name, runs-on, steps

### Community 98 - "Community 98"
Cohesion: 0.50
Nodes (4): test, name, runs-on, steps

### Community 99 - "Community 99"
Cohesion: 0.50
Nodes (4): typecheck, name, runs-on, steps

### Community 103 - "Community 103"
Cohesion: 0.67
Nodes (3): Factory Data Ticket Issue Template, Generated Types Must Be Committed, Factory Data Ticket

## Ambiguous Edges - Review These
- `pnpm-Only Constraint` → `Decision D-D: Bun Only`  [AMBIGUOUS]
  README.md · relation: conceptually_related_to
- `Forbidden Technology List` → `AI Key Setup in Plan`  [AMBIGUOUS]
  apps/mobile/.cursor/plans/integrate_council_ai_assistant_from_lovable_into_mobile_template_a61e1f97.plan.md · relation: conceptually_related_to

## Knowledge Gaps
- **34 isolated node(s):** `expo/tsconfig.base`, `Manual Run Ticket Flow`, `Template Connections`, `Template Copy Checklist`, `Anti-Personas` (+29 more)
  These have ≤1 connection - possible missing edges or undocumented components. (Counts symbols only; 713 node(s) total have ≤1 connection when file, concept and rationale nodes are included.)
- **45 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `Decided vs Actual Stack Table` connect `Community 83` to `Community 70`, `Community 43`, `Community 44`, `Community 21`, `Community 29`?**
  _High betweenness centrality (0.133) - this node is a cross-community bridge._
- **What connects `expo/tsconfig.base`, `Manual Run Ticket Flow`, `Template Connections` to the rest of the system?**
  _34 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.045454545454545456 - nodes in this community are weakly interconnected._
- **Why does `Git, Tickets and CI Rules` connect `Community 26` to `Community 40`, `Community 59`, `Community 76`, `Community 21`?**
  _High betweenness centrality (0.096) - this node is a cross-community bridge._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06097560975609756 - nodes in this community are weakly interconnected._

### Low-confidence Hints
_AMBIGUOUS edges — the extractor was unsure. Verify before acting on these._

- **What is the exact relationship between `pnpm-Only Constraint` and `Decision D-D: Bun Only`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
- **What is the exact relationship between `Forbidden Technology List` and `AI Key Setup in Plan`?**
  _Edge tagged AMBIGUOUS (relation: conceptually_related_to) - confidence is low._
