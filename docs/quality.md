# My Tesla quality gates

Run `python3 tools/quality.py check` before completing a change.
The runner reads ordered command arrays from `PROJECT.json` and stops on the first failure.
A check can set environment variables with an `env` object of text values, such as `{"DO_NOT_TRACK": "1"}`.
The checks `spec`, `secrets`, `format`, `source-comments`, `lint`, `markdown`, `unused`, `test`, `commits`, and `verify` must exist, with the IDs in `quality.required`. An absent required check fails the runner. A skipped check is not a pass.

## Gates

| Gate | Command |
| --- | --- |
| Spec | `openspec validate --all --strict` with OpenSpec 2.0.0, through `npx` |
| Secrets | `python3 tools/check-secrets.py`, with gitleaks 8.30.1 |
| Format | `bun run format:check` (Prettier 3.9.9) |
| Source comments | `bun run check:source` |
| Lint | `bun run lint` (ESLint with the Next.js rules) |
| Mobile lint | `bun run --cwd mobile lint` (ESLint 9 with the Expo rules) |
| Types | `bun run typecheck` (`next typegen`, then `tsc --noEmit`) |
| Mobile types | `bun run --cwd mobile typecheck` (`tsc --noEmit` with TypeScript 6) |
| Unused code | `bun run check:unused` (knip 6.39.0) |
| Verify skill | `python3 tools/check-verify.py` |
| Markdown | `markdownlint-cli2` 0.24.1 with `.markdownlint-cli2.jsonc`, through `npx` |
| Tools | `ruff format --check`, `ruff check`, `mypy`, `vulture`, and `unittest` over the Python files in `tools/`, under IDs that start with `tools-` |
| Tests | `bun test`, which also runs the pure tests in `mobile/` |
| Commits | `python3 tools/check-commits.py` |

The build is a product check. CI runs `bun run build` after the gates.

The root ESLint, TypeScript, and knip configurations leave out `mobile/`, which has its own. The format and source comment gates cover `mobile/`. Read [Mobile app](mobile.md#checks).

## Enforcement

| Layer | Runs | Effect |
| --- | --- | --- |
| Git `pre-commit` hook | Each commit | Runs `quality.py check`. |
| Git `commit-msg` hook | Each commit | Rejects attribution in the message, an identity other than the owner, and unsigned commits. |
| Git `pre-push` hook | Each push | Runs the project `test` command and the `commits` check. |
| CI `checks` job | Each push, and each pull request | Runs `quality.py check`, then `bun run build`. |
| Branch ruleset | Each push to `main` | Blocks force pushes and deletion today. `.github/rulesets/main.json` also requires a passing `checks` job, signed commits, and linear history. The owner did not apply it yet. |
| Claude Code `PreToolUse` | Each tool call | `agent_hooks.py guard` blocks hook bypass, force pushes, commits on `main`, pushes to a published `main`, GitHub merges, attribution in commits and pull requests, and task references. |
| Owner's approval hook | Before a command or an edit in Claude Code | Lives in the owner's user settings, not in this repository. It stops a command that deletes uncommitted work, an edit of a check file or an approved acceptance test, a merge with `--changed-checks`, and a public release. The owner's answer to a question lets it pass one time. |
| Claude Code `attribution` | Each commit and pull request | Turns off Claude Code's co-author trailer, pull request footer, and session link. |
| Claude Code `Stop` | Each time the agent finishes | `agent_hooks.py stop` runs `quality.py check` when the working tree changed since the last run. A failure makes the agent continue. Each failing state is reported once, so a turn without changes cannot loop. |
| Claude Code `SessionStart` | Each session | `agent_hooks.py session` reports missing Git hooks, and a missing or different OpenSpec CLI. |

The Git hooks, CI, and the ruleset apply to every agent and every person. The Claude Code hooks apply only to Claude Code.
The guard fails open: when it cannot run, Claude Code continues, and the Git hooks, CI, and ruleset still apply.
The first commit and the first push of `main` pass the guard, so a new repository can start.

Install the Git hooks after each clone with `python3 tools/quality.py hooks-install`.
Apply the ruleset once per repository: `gh api -X POST repos/<owner>/<name>/rulesets --input .github/rulesets/main.json`. The ruleset needs a public repository, or a paid GitHub plan for a private one.
Set the merge options once per repository: `gh repo edit --enable-squash-merge=false --enable-rebase-merge=false --delete-branch-on-merge`. Linear history already blocks the merge-commit button, and GitHub deletes each merged branch.

### Windows

The checks and the hooks run on Windows with these conditions:

- `python3` starts a real Python 3.12 or later. The `python3` alias of the Microsoft Store only opens the Store.
- `uv`, `node`, and gitleaks are on `PATH`.
- The tools read Git output and commit messages as UTF-8, in each locale. They read file names from Git as bytes, so a name that is not UTF-8 does not stop a check or the Stop hook.
- Without the right to make symbolic links, Git writes each link as a small file that holds the link target. The source comment check skips each path that the index records as a link.

## The check list comes from main

`quality.py check` runs the checks of the branch. It then runs each check that `main` has and the branch removed. So a branch cannot pass because it removed a check.

A branch can change the command of a check, because a new version of a tool needs that. `quality.py merge` then refuses the branch until the owner says yes and the command gets `--changed-checks`. It names each of these changes:

- a check, or any other value under `quality` in `PROJECT.json`
- the `test` command, and the `scripts` in `package.json`
- a new, changed or deleted file that runs or configures a check: the Python files and the tests in `tools/`, `.claude/settings.json`, the workflows, the rulesets, and the configuration of the hooks, gitleaks, and the format, lint, type and unused-code tools
- a changed or deleted acceptance test

To remove a check, merge a branch where its command does nothing. Then remove it on a second branch.

## Verify skill

`.agents/skills/verify/SKILL.md` says how to start the project, and holds one flow for each capability in `openspec/specs/`. Claude Code runs it before a commit and with `/verify`. `.claude/skills/verify` links to it.

`tools/check-verify.py` fails when a capability has no flow. It also fails when a part that starts with `{fill in` is still open after the first capability. So the skill grows with each feature. A tool cannot see if a flow is correct, so the review compares each changed behavior with its flow.

## Acceptance tests

Acceptance tests say what "done" means for a spec change. An agent writes them before the code, and the user reads each one. Keep the set small: one to five tests for a change.

- Put them in `tests/acceptance/`, and make the `test` command run them.
- Test from the outside, through the page, the API or the command line, so that each good solution passes.
- Aim at what can look right and still be wrong.

| Kind | Use it for |
| --- | --- |
| End to end | A real flow of a user or a client |
| Property | A rule that must hold for each input, checked with many generated inputs |
| Comparison | A migration or a rewrite. Send the same input to the old and the new code, and compare the results |

Show the user which tests fail today, and why. After the approval, commit the tests before the code. An approved test changes only after a new approval.

## Review

`REVIEW.md` tells the reviewer what counts as a failure in this project, which evidence a finding needs, and what to leave out. `/code-review` reads it. The first section belongs to the project. The block between the `foundation` markers is shared.

The review and the `verify` skill do different work. The reviewer reads the change. The skill runs the product.

## Secrets and private data

`tools/check-secrets.py` runs gitleaks with its default secret rules and the rules in `.gitleaks.toml`. It scans the staged changes, then every commit that `HEAD` reaches. It reads `.gitleaks.toml` from the default branch of `origin` once that branch holds the file, so a branch cannot loosen its own rules. It ignores `gitleaks:allow` marks.

| Rule | Finds | Passes |
| --- | --- | --- |
| Default rules | Tokens, keys, and credentials of known services | Nothing |
| `private-email` | An email address | `example.com`, `example.org`, `example.net`, and `.example` addresses, `noreply` addresses, the owner's commit address, and file names such as `logo@2x.png` |
| `private-ip-address` | An IPv4 address | The loopback and unspecified addresses, the documentation ranges `192.0.2.0/24`, `198.51.100.0/24`, and `203.0.113.0/24`, the resolvers `1.1.1.1` and `8.8.8.8`, and lines with a version number, a browser version, or SVG path data |
| `private-home-path` | A path under `/Users/` or `/home/` | Service accounts such as `runner` and `node` |
| `agent-attribution` | A line in a file that credits an AI agent | Nothing |

The privacy rules skip lockfiles. The secret rules still scan them. The tests and the specs of the rules themselves may name agents and email addresses.

The check also reads each tracked text file up to 2 MB, its path, and the target of each symbolic link, for a task ID of the board in `PROJECT.json`. `KEY-12` in capital letters matches at each place. `key-12-` in small letters matches as the start of a slug. The check reads `board.key` from the default branch of `origin`, or from the working tree when that branch has none. With no key, it prints a notice and finds no task ID. Decision 0009 in the foundation template records the rule. The task names the branch, the commits, and the pull request. The repository names no task.

- No rule finds a task ID of another board, or a task status in plain words. Read each diff for those.
- Only the user adds an allowlist entry, in a reviewed pull request. The entry takes effect after that pull request merges.
- No rule can find a private name or a hostname. Read each diff for those.
- A secret in an old commit fails the check until the history is rewritten. Rotate the secret in every case.
- `.gitleaksignore` lists 18 old findings of this repository by commit, file, and line. [Decision 0047](decisions/0047-foundation-version-3.md) gives the reason. Only the owner adds a line.
- Install gitleaks with `brew install gitleaks`. CI installs version 8.30.1 and verifies its checksum. gitleaks takes security patches only. Betterleaks, from the same author, reads the same rule file.

## Commit identity

No AI agent is named in a commit, and the owner in `PROJECT.json` is the committer of every commit. Decisions 0003 and 0004 in the foundation template record the rule. `tools/check-commits.py` reads every commit from `HEAD`, or from the ref being pushed in the pre-push hook. It skips the commits up to `quality.commits.since` when that is set. It reads `owner` and `since` from the default branch of `origin`. A branch's own `since` counts only when it names a commit already on that branch. A commit fails when:

1. its author or its committer is an AI agent, by name or by email address;
2. its message names an AI agent: in a `Co-authored-by` or other trailer, in a line that starts "Generated", "Created", "Written", or "Made" with an agent's name, with a robot emoji, or with an agent's email address;
3. its committer is not the owner, by name and email;
4. it has more than one parent;
5. it has no good signature, on a machine with an SSH allowed signers file. In CI the GitHub ruleset checks signatures instead;
6. its subject is longer than 72 characters, starts with neither a capital letter nor a digit, ends with a period, or is followed by a line that is not empty. A `Revert` or a `Merge` subject may be longer. A `fixup!` or `squash!` commit fails: amend the commit, or squash it in a rebase;
7. it is new on its branch, and its message holds a task reference: a line that starts with `Task:`, or a task ID of the board in `PROJECT.json`. The commits that the default branch of `origin` already holds are not checked for this. The check also fails when the name of the current branch, or of the pull request branch in CI, holds a task ID.

A human contributor may be the author or a co-author of a commit.

With `--message FILE`, the `commit-msg` hook checks the new message, the identity that will commit, and `commit.gpgsign`. It also checks the branch. The name is one of `feat-`, `fix-`, `docs-`, `chore-`, `refactor-`, and `test-` with a slug, such as `feat-add-parser`. A name with a task ID fails. The default branch, named by `github.default_branch` in `PROJECT.json`, takes only the first commit of a project.

### Contributions

Rules 3 to 5 and the branch rules are skipped in contribution mode. The owner rebases a contributor's commits before the merge, which makes the owner their committer and signs them. The check is in contribution mode in a clone whose `origin` is not the project's repository, and in CI for a pull request from a fork. It prints a notice in that mode.

### Merging

GitHub has no fast-forward merge, and its merge, squash, and rebase methods each make GitHub the committer. Merge with `python3 tools/quality.py merge <branch>` on a clean `main`, and add `--changed-checks` when the owner approved a changed check. The command:

1. fetches `origin`;
2. fast-forwards `main` to `origin/main`, then to `origin/<branch>`, and stops if either is not a fast-forward;
3. runs the `commits` check;
4. pushes `main`, which GitHub accepts only when the commit passed its `checks` job.

GitHub then marks the pull request as merged and deletes its branch. When `main` has moved on, rebase the branch, push it with `--force-with-lease`, and wait for CI again.

`quality.commits.since` names the last commit before this repository took version 3 of the foundation.

### Known limits

- `git cherry-pick` and `--cleanup=verbatim` skip parts of the `commit-msg` hook. The pre-push hook and CI still read the commit.
- The required check accepts only the GitHub Actions app (ID 15368). But the workflow runs from the branch under test, so a branch can weaken it for its own CI run. The merge command then names each changed file, and needs `--changed-checks`.
- The merge command does not read tool settings inside `pyproject.toml`, because each new dependency changes that file. It cannot see that a branch weakened an acceptance test that it also added. Read both in the diff.
- GitHub cannot tell an agent's push from the owner's. Only `AGENTS.md` limits when an agent runs the merge command.
Read [pre-commit's hook documentation](https://pre-commit.com/) for hook installation and stages.

## Source comment policy

Code files hold no comments: no line, inline, block, or doc comment, no docstring, and no commented-out code.
Put explanations in names, types, small functions, and docs.

`bun run check:source` runs `tools/check-source-policy.ts`. It lists the tracked and the untracked files with `git ls-files`, and checks them two times:

1. A real parser reads each file of these types. It also finds a file that does not parse.

   | Files | Parser |
   | --- | --- |
   | `.ts`, `.tsx`, `.js`, `.mjs`, `.json` | The TypeScript compiler, through `tools/check-source-comments.mjs` |
   | `.css` | PostCSS |
   | `.yml`, `.yaml` | The `yaml` package CST |
   | `.gitignore`, `.gitattributes`, `.editorconfig`, `.prettierignore`, `.env.example`, `.dockerignore`, `Dockerfile` | A line rule, because these formats allow only whole-line comments |

2. `tools/check-source-comments.py` reads every code file with a lexer for its language, also Python and TOML. An unknown file type fails the gate.

The Claude Code guard uses the same lexer before each Write and Edit. It does not check a file that Git ignores.

`quality.source_comments` in `PROJECT.json` holds the exceptions of the lexer. `directives` holds regular expressions for tool directives, and is empty. `exclude` holds glob patterns for generated or vendored files. Only the owner adds an entry. The gate and the guard read both lists from `origin/main` once `main` defines them, so a branch cannot widen them for itself.

Exceptions:

1. Markdown files, the `.txt` alt texts of the preview images, and `LICENSE` are documents, not source.
2. `bun.lock` and `mobile/bun.lock` are generated.
3. Image and font files are assets.
4. `next-env.d.ts` is generated and ignored by Git.
5. `AGENTS.md` keeps the Next.js agent block with its HTML markers. `next dev` writes that block.
6. `src/app/icon.svg` is an asset. It holds a CSS media query for the dark theme and no comment.
7. `src/components/ui/` holds files from the shadcn CLI. The source gate checks them. The unused-code gate skips only their unused exports, through `ignoreIssues` in `knip.json`.
8. `src/components/ui/map.tsx` is the mapcn registry file, 2,696 lines of third-party code with its own comments. The source gate skips this one file, through `exclude`, so that `shadcn add @mapcn/map --overwrite` stays a clean update. The only local change is the MapLibre worker URL. It points at `/maplibre/<version>/maplibre-gl-worker.mjs`, which the app serves from `node_modules`, not at unpkg. ESLint also skips it, because the React Compiler rules flag 13 ref reads in the upstream code.
9. `src/lib/app/contract.ts` holds the types of the app API. The mobile app imports them through the `@contract` path, so the unused-code gate skips only its unused exported types, through `ignoreIssues` in `knip.json`.
10. `.gitleaksignore` is a generated list of fingerprints. The lexer has no parser for it, so `exclude` names it.

## Product validation

Checked on 2026-09-30 through an SSH tunnel to a TeslaMate database:

1. `GET /api/health` returned 200 with `{"status":"ok","database":"ok"}` as `teslamate_ro`.
2. The session showed `default_transaction_read_only = on` and `statement_timeout = 15s`. A `CREATE TABLE` failed with "cannot execute CREATE TABLE in a read-only transaction".
3. With the `teslamate` user, the route returned 503 and the refusal message.
4. `bun run build` passed. `/` is static, and `/api/health` is dynamic.

The `verify` skill holds one flow for each main feature on demo data.
Keep checks free of commits or pushes made only to test a hook.
Report device, integration, CI, and live checks separately.

## Layout check

The layout check opens every page of the demo in WebKit, the Safari engine, and in Chrome. It uses widths of 390, 768, 1007, 1280, and 1440 px, with metric and with US units. It fails when a value wraps to a second line, when a value is cut off, or when a page is wider than the screen.

1. Install the test browsers one time:

   ```bash
   bunx playwright-core install webkit chromium
   ```

2. Start the demo:

   ```bash
   DEMO_MODE=1 bun run dev
   ```

3. Run the check in a second terminal:

   ```bash
   bun run check:layout
   ```

Set `BASE_URL` for another address. Add `webkit` or `chromium` to check one engine. On a busy machine, check one engine at a time, because the system can stop a browser when memory runs low. The check then stops after 90 s without progress. The check needs about 12 minutes, so it is not part of CI. Run it after a change to a page layout, a font size, or a value format.

## Continuous integration

`.github/workflows/checks.yml` installs Node.js 24, Bun 1.4.3, uv 0.13.1, and gitleaks 8.30.1 with a pinned checksum. It fetches the whole history for the commit and secret checks, runs `bun install --frozen-lockfile` at the root and in `mobile/`, runs the gates, and runs `bun run build`. It needs only `contents: read`. The actions use full commit hashes.

`.github/workflows/image.yml` builds the container image for `linux/amd64` and `linux/arm64` on each `v*` tag, and pushes it to GitHub Container Registry. A manual run on a branch pushes the tags `sha-<commit>` and `<branch>-test`, and it does not move `latest`. It needs `packages: write`. Its Docker actions also use full commit hashes: setup-qemu-action 4.4.0, setup-buildx-action 4.4.1, login-action 4.6.0, metadata-action 6.2.0, and build-push-action 7.4.0.

The [Cloudflare workflow](../.github/workflows/deploy-cloudflare.yml) builds the static landing page on a push to `main`. After you change the screenshots, check both the [static page and the demo server](demo-site.md).

Give CI only its required permissions.
Pin third-party actions to full commit hashes and record their selected releases in the stack research.
Read [GitHub's action security guide](https://docs.github.com/en/actions/reference/security/secure-use) for action pins.
