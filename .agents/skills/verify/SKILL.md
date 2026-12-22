---
name: verify
description: Run this project as a user does and check a change in it. Use it before each commit that changes what a user, an API or a stored data shape can observe, and each time someone asks if a change works.
---

# Verify a change

This skill says how to start this project and how to walk through each feature.
Tests show that the code does what the tests say. This skill shows that the product works.

## Start

Give the exact commands, from a fresh clone, without a real secret.

1. Install: {fill in: the install command}
2. Test data: {fill in: the command that creates the users and records that the flows need}
3. Start: {fill in: the start command}
4. Ready when: {fill in: the address or the output that shows the project is up}
5. Stop: {fill in: the stop command}

## Check a change

1. Start the project.
2. Find each flow below that the change touches. Walk through it, step by step.
3. Try one thing that must fail, such as a wrong password or an empty field. Make sure that it fails in the right way.
4. Look at one flow near the change that must stay the same.
5. Show the evidence: the command output, the response, or a screenshot. A sentence that says "it works" is not evidence.
6. Report each step that you did not run, with the reason.

For a screen without a test tool, use computer use. Describe each control before you use it: its name, its place, and what a click does.

## Keep this skill current

Do this on the same branch as the change.

- A new capability in `openspec/specs/` gets a flow here with the same name. The `verify` check fails without it.
- A changed behavior changes its flow. The review checks this.
- A removed capability loses its flow.
- A step that failed for a reason outside the change gets the fix here, so the next run does not lose the time again.

## Flows

Write one section for each capability. Name it as its folder in `openspec/specs/`, for example `### sign-in`.
Give the steps, the result that a user sees, and one case that must fail.
