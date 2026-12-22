# 0047: Version 3 of the project foundation

Date: 2026-12-22

Status: Accepted

## Context

The repository used version 1 of the foundation template: one check runner, a commit hook, and a push hook. Version 3 adds hooks for coding agents, a secret scan, a commit check, a Markdown check, a review guide, and a skill that runs the product.

## Decision

1. Take the tools of version 3. Use the public wording of the shared rules, because this repository is public. The agent guard has no rule about private notes for the same reason.
2. Keep each check of version 1. `check:source` keeps its parsers for TypeScript, CSS, and YAML. It then runs the shared comment check over every file, which replaces the old Python adapter.
3. Exclude `src/components/ui/map.tsx` and `.gitleaksignore` from the comment check. [The quality gates](../quality.md#source-comment-policy) give the reasons.
4. List 18 old findings of the secret scan in `.gitleaksignore`. Each one is a made-up value: an `example.com` address with capital letters in a test, a home network address in a test, or the host address of the Android emulator in the mobile guide. The list names a commit, a file, and a line, so a new finding still fails.
5. Check the commits after `b9e1e70` only. The older history holds merges that GitHub made.
6. Allow the HTML table elements in Markdown, because `docs/screenshots.md` shows two pictures side by side.

## Effects

A commit now needs gitleaks and uv on the machine. The commit hook takes longer, because it also runs the tests of the tools. A merge that changes a check needs the approval of the owner.
