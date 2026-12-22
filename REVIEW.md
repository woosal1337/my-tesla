# Review instructions

## Failure in this project

My Tesla shows the location history of a real person: where a car parks, where it charges, and every route.
The worst bug here is a page, an API answer, or a file that shows this history to a person without a session.
Treat each of these as Important in each case:

- A new path in `isPublicPath()` or `isCalendarFeed()` in `src/lib/auth/paths.ts`, a change to the `matcher` in `src/proxy.ts`, or a check there that now lets a request pass.
- An answer that holds a position, an address, or a route when Settings hides the maps, or that holds a position nobody asked for in `summary.json`.
- A database call outside `src/lib/`, or a module with database access that lost its `server-only` import.
- A write to the TeslaMate database or to the MQTT broker, or a session without `default_transaction_read_only` and the statement timeout.
- A real car, a real address, a real host name, or a real screenshot in the repository. The repository is public. Demo data comes from `src/lib/demo/` and `tools/demo/` only.
- A change to the static landing page that serves a dashboard route or an API route. A merge to `main` publishes that page.

The second worst bug is a wrong number. When a query or a figure changes, compare it with the matching TeslaMate Grafana query, and check the units, the time zone, and a car without records.
When `src/lib/app/contract.ts` changes, check that an older mobile app still reads the answer, because phones update later than the server.

<!-- BEGIN:foundation -->
## How this guide and the verify skill differ

- This guide is for the reviewer. The reviewer reads the change and looks for what is wrong in it.
- The `verify` skill is for the person or the agent that made the change. It runs the product and shows that the change works.

A review does not replace a run, and a run does not replace a review.

## Severity

**Important** is a finding that must be fixed before the merge:

- The change does not do what the task or the spec says, or does only a part of it.
- It breaks a behavior that worked before, also in a caller that the change does not touch.
- It loses, corrupts or overwrites data, or it cannot be undone.
- It shows data to a person who must not see it, or it skips a permission check.
- It puts a secret or private data in a file, a log, an error message or a URL.
- It lets a development shortcut run in production.
- It hides an error, so that a failure looks like a success.
- It weakens a gate: a check, a hook, a workflow, a ruleset, or a test that now asserts less.
- It fails under real load: a query for each row, an unbounded list, a missing timeout, or a race.

**Nit** is everything else: a name, a style, a small simplification. Report at most five nits in one review. If there are more, name the pattern one time.

## Evidence

- Give the file and the line for each claim about behavior. Read the code that proves it. A name is not proof.
- Give the input or the state that starts the failure, and the wrong result that follows. Without both, do not report it as Important.
- If a bug is part of a pattern, list each place, so that one change fixes all of them.
- If you are not sure, say so and say what would settle it. Do not raise the severity to get attention.
- Look for a second reason before you report. Many first findings are wrong because a caller already handles the case.

## Always check

1. **The request.** Compare the change with the task, the spec and the acceptance tests. Name each thing that is missing, and each thing that nobody asked for.
2. **The callers.** Search for every use of a changed function, field, route, setting or file name.
3. **The edges.** Try empty, one, many, very long, duplicate, wrong type, other time zone, and a second click.
4. **The failure path.** Follow each external call to the point where it times out, returns an error, or returns half of the data.
5. **Trust.** Input from a user, a file, a webhook or another service is checked on the server, before it is used.
6. **Data changes.** A migration works on real data, works when it runs two times, and has a way back.
7. **Tests.** A test fails without the change. An acceptance test that someone approved is not weaker than before.
8. **The verify skill.** A changed behavior has a changed flow in `.agents/skills/verify/SKILL.md`.
9. **The checks.** Read each change in `PROJECT.json`, `tools/`, `.github/` and `.claude/` first. Ask what it no longer catches.
10. **Public text.** No secret, private name, private address, task ID or AI credit is in a file, a commit or the pull request.

## Do not report

- Anything that a check in `PROJECT.json` already finds: format, lint, types, unused code, comments, Markdown and secrets.
- Lockfiles, generated files and vendored files.
- A problem that was there before the change. List it one time at the end, apart from the findings.
- Advice for the future, such as an option, a layer or a setting that nobody asked for.
- Praise, or a summary of what the change does.

## A second review

- Read only what changed after the first review, and check that each finding is fixed.
- Do not report a new nit. Report a new finding only if it is Important.
- Stop after two rounds. If an Important finding is still open, tell the owner.

## The report

Order the findings by severity. Give for each one: the file and the line, the claim in one sentence, the failure in one sentence, and the smallest fix.
If there is no finding, say so, and name what you checked and what you could not check.
<!-- END:foundation -->
