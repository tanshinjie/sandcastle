# SandCastle Workshop Instructions and Local Setup Notes

This document summarizes the instructions taught in the YouTube workshop at `https://www.youtube.com/watch?v=-QFHIoCo-Ko&t=15s`, based on AI video analysis of the workshop and corroboration with the official SandCastle repository and npm package documentation. The speaker is **Matt Pocock**, and the tool discussed is **SandCastle**, a TypeScript library for orchestrating AI coding agents in isolated sandbox environments.[^sandcastle-readme]

## Local setup completed

I created a local SandCastle project at the following path:

```text
/Users/tanshinjie/manus-desktop/tmp/sandcastle-workshop
```

The project has been initialized as a Git and npm project. The SandCastle npm package and `tsx` have been installed as development dependencies, and `.sandcastle/` has been scaffolded using the **parallel planner with review** template because that template best matches the workshop workflow of planning parallelizable work, implementing issues, reviewing them, and merging branches.

| Item | Status |
| --- | --- |
| Local directory | `/Users/tanshinjie/manus-desktop/tmp/sandcastle-workshop` |
| Git repository | Initialized |
| npm project | Initialized |
| Installed packages | `@ai-hero/sandcastle`, `tsx` |
| Scaffolded config | `.sandcastle/` generated |
| Template selected | `parallel-planner-with-review` |
| Agent selected | Claude Code |
| Model selected | `claude-opus-4-7` |
| Sandbox provider selected | Docker |
| Backlog manager selected | GitHub Issues |
| Environment file | `.sandcastle/.env` created from `.sandcastle/.env.example` |
| Docker image | Not built, because Docker did not report a local version |

The generated project includes these key files:

```text
.sandcastle/.env
.sandcastle/.env.example
.sandcastle/.gitignore
.sandcastle/CODING_STANDARDS.md
.sandcastle/Dockerfile
.sandcastle/implement-prompt.md
.sandcastle/main.mts
.sandcastle/merge-prompt.md
.sandcastle/plan-prompt.md
.sandcastle/review-prompt.md
package.json
package-lock.json
```

## Required next steps before running

Before SandCastle can actually run an AI coding agent, you need to complete the remaining local prerequisites. SandCastle requires Git and a sandbox provider. Its official documentation lists Docker Desktop, Podman, and Vercel as built-in sandbox provider options, with Docker Desktop being the most common for local development.[^sandcastle-readme]

| Step | Command or action | Notes |
| --- | --- | --- |
| 1 | Install or start Docker Desktop | The local machine did not return a Docker version during setup. |
| 2 | Edit `.sandcastle/.env` | Add `ANTHROPIC_API_KEY=` and, if using GitHub Issues, `GH_TOKEN=`. |
| 3 | Build the Docker image | Run `npm run sandcastle:build-image`. |
| 4 | Customize prompts | Edit `.sandcastle/plan-prompt.md`, `implement-prompt.md`, `review-prompt.md`, and `merge-prompt.md`. |
| 5 | Customize standards | Edit `.sandcastle/CODING_STANDARDS.md` so the reviewer agent uses your project conventions. |
| 6 | Run SandCastle | Run `npm run sandcastle`. |

The package scripts added to `package.json` are:

```json
{
  "scripts": {
    "sandcastle": "npx tsx .sandcastle/main.mts",
    "sandcastle:build-image": "npx sandcastle docker build-image"
  }
}
```

## SandCastle quick-start instructions from the workshop

The workshop’s concrete SandCastle setup instructions align with the official README quick start: install the package, run the init command, copy the environment example, fill in API keys, and run the generated script.[^sandcastle-readme]

```bash
npm install --save-dev @ai-hero/sandcastle
npx sandcastle init
cp .sandcastle/.env.example .sandcastle/.env
npx tsx .sandcastle/main.ts
```

The JS API shown in the workshop and README is conceptually:

```ts
import { run, claudeCode } from "@ai-hero/sandcastle";
import { docker } from "@ai-hero/sandcastle/sandboxes/docker";

await run({
  agent: claudeCode("claude-opus-4-7"),
  sandbox: docker(),
  promptFile: ".sandcastle/prompt.md",
});
```

The setup note from the workshop was that the first Docker-backed run may download or build a special Docker image. The speaker warned workshop attendees not to do that live because it would consume conference Wi-Fi bandwidth.

## Full workshop instruction extraction

### 1. Use software engineering fundamentals with AI

The workshop’s opening thesis was that AI coding does not invalidate classic software engineering principles. The speaker pointed to traditional ideas from books like *The Pragmatic Programmer* and *A Philosophy of Software Design* as still relevant when working with coding agents. The practical instruction is to treat AI as an amplifier of good engineering discipline, not as a replacement for it.

### 2. Keep agents in the “Smart Zone”

The speaker described a practical limitation of current LLMs: they do their best work early in a conversation, before the context window becomes crowded with code, logs, and prior conversation. The instruction is to keep tasks small enough that the model remains in its effective working range, described in the video as approximately the first **100k tokens**.

> Do not rely on the theoretical maximum context window. In practice, agent quality drops as the context becomes overloaded.

### 3. Avoid context compaction as a default strategy

The workshop warned against repeatedly compacting or summarizing long conversations. The speaker compared the preferred workflow to *Memento*: once a task is complete, clear the context and start a new agent session from a clean system prompt. The instruction is to prefer **fresh contexts** over endlessly summarized old contexts.

### 4. Begin with alignment, not implementation

The first human-in-the-loop phase is alignment. Start with a rough input such as `client-brief.md`, then use a skill or command like:

```text
/grill-me
```

The purpose is not to generate a plan immediately. The purpose is to force the AI to interview you, uncover assumptions, walk through decision trees, resolve dependencies, and establish a shared understanding of the feature.

### 5. Create the “destination” document after alignment

After the grilling/alignment phase, ask the AI to write a Product Requirements Document using:

```text
/write-a-prd
```

The instruction is not to over-edit the PRD manually. If alignment was done well, the PRD is mainly a summary of shared understanding, and summarization is something the model is already good at.

### 6. Prefer Kanban tickets over sequential plans

The workshop warned against sequential numbered plans such as “Phase 1, Phase 2, Phase 3” because they force a single linear execution path. The instruction is to convert the PRD into a Kanban board made of independently grabbable tasks, with explicit blocking relationships.

```text
/prd-to-issues
```

This task structure enables parallel agents to work on different issues safely.

### 7. Plan in tracer bullets or vertical slices

The speaker warned that AI agents often plan horizontally, such as building the database layer, then the API layer, then the UI layer. This delays integration feedback. The instruction is to force the plan into **vertical slices**, also called **tracer bullets**, where each task cuts through the stack end to end.

A better ticket is therefore not “build all database tables.” A better ticket is “create one thin working flow from database to API to UI for one user-visible behavior.”

### 8. Move implementation to AFK mode

The workshop separated **human-in-the-loop** work from **away-from-keyboard** work. Requirements alignment and planning should involve the human. Implementation should be structured so agents can work through the backlog autonomously.

The speaker referenced a script named:

```bash
once.sh
```

The described purpose of the script was to feed backlog issues into the AI implementation loop.

### 9. Give agents strong feedback loops

The workshop emphasized that automated tests, type checking, linting, and similar fast feedback loops define the ceiling of the AI’s coding performance. Without them, the agent is effectively coding blind.

The instruction is to invest in feedback loops before expecting reliable autonomous implementation.

### 10. Enforce TDD for agent work

The speaker warned that when an AI writes tests after implementation, it often writes tests that mirror its own flawed logic. The instruction is to enforce test-driven development:

1. Write the failing test first.
2. Verify that it fails.
3. Implement the feature.
4. Verify that the test passes.

This Red-Green loop helps prevent the model from inventing self-confirming tests.

### 11. Design deep modules, not shallow module soup

The workshop distinguished **deep modules** from **shallow modules**. Shallow modules spread behavior across many tiny, interdependent files, which makes it hard for agents to reason about boundaries. Deep modules expose simple interfaces while hiding complexity internally.

The instruction is to own the interfaces yourself and delegate implementation behind those interfaces to the AI. A suggested command or skill was:

```text
/improve-codebase-architecture
```

Use it to ask the AI to inspect a repository and suggest where shallow modules can be consolidated into deeper modules.

### 12. Delete or close stale planning documents

The speaker warned about documentation rot. PRDs, markdown plans, and temporary design documents should not remain permanently in the repository after the feature is implemented, because stale documents become bad future context for agents.

The instruction is to delete the PRD after implementation or close the issue once it is complete.

### 13. Separate push instructions from pull instructions

The workshop distinguished two kinds of instructions:

| Instruction type | Meaning | Best use |
| --- | --- | --- |
| Pull instruction | A skill or instruction the AI can choose to invoke when useful | Implementation-time optional behavior |
| Push instruction | A system prompt or rule injected into every context | Hard constraints such as coding standards |

The instruction is to use push instructions for non-negotiable rules and pull instructions for situational workflows.

### 14. Add an automated reviewer in a fresh context

The workshop recommended running an automated AI code review step immediately after implementation. The reviewer should start in a fresh context, making it more likely to remain in the Smart Zone and more critical than the implementer, which may be context-degraded after coding.

This is why the local setup uses the `parallel-planner-with-review` SandCastle template.

### 15. Use SandCastle for advanced orchestration

SandCastle is the speaker’s orchestration tool for running coding agents in isolated sandboxes. It manages worktrees, sandboxes, branches, and commits. The official README describes the flow as invoking agents with `sandcastle.run()`, sandboxing the agent with a configurable branch strategy, and merging commits from branches back into the main work.[^sandcastle-readme]

The workshop referenced the speaker’s production repository as an example:

```text
https://github.com/mattpocock/course-video-manager
```

## References

[^sandcastle-readme]: Matt Pocock, “SandCastle,” GitHub repository and README, `https://github.com/mattpocock/sandcastle`.
[^sandcastle-npm]: npm package page, `@ai-hero/sandcastle`, `https://www.npmjs.com/package/@ai-hero/sandcastle`.


## Latest verification on 2026-05-21

Docker is now installed and the SandCastle Docker image was successfully built locally as `sandcastle:sandcastle-workshop`. The original generated Dockerfile failed on macOS because the host group ID `20` already exists inside the Debian-based image. I patched `.sandcastle/Dockerfile` so it reuses the existing group when necessary instead of failing during `groupmod`.

Docker Desktop’s credential helper also hung while resolving Docker Hub metadata. To make future builds reproducible, I added `npm run sandcastle:build-image:local`, which builds the same image with a temporary Docker config and the legacy Docker builder. I also added `npm run sandcastle:smoke`, which checks that the built image starts and contains the expected runtime tools.

The smoke test passed with the following verified runtime state: the container starts as user `agent`, Node is available as `v22.22.3`, Git is available as `2.39.5`, and Claude Code is installed as `2.1.146`.

A full `npm run sandcastle` workflow was attempted after creating the required initial Git commit. The Docker/image side is working, but the workflow currently stops before running Claude because GitHub CLI is not authenticated. SandCastle needs `GH_TOKEN` to read GitHub issues, and `.sandcastle/.env` currently does not have `GH_TOKEN` or `ANTHROPIC_API_KEY` populated.

Use this sequence after adding credentials:

```bash
cd /Users/tanshinjie/manus-desktop/tmp/sandcastle-workshop
# edit .sandcastle/.env and fill ANTHROPIC_API_KEY and GH_TOKEN
npm run sandcastle:build-image:local
npm run sandcastle:smoke
npm run sandcastle
```
