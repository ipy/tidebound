# Sailing contributor agreement

## Documentation first

Read [decisions and traceability](docs/requirements.md), the linked chapters for your task, [scope](docs/game-scope.md), [plan](docs/plan.md), [contracts](docs/contracts.md) and [verification](docs/verification.md) before changing code. English is required for documentation, identifiers and technical notes. Localized player copy belongs in catalogs.

Every implementation, test, refactor and tooling change needs a documented task, rationale, affected files or boundary, interface and acceptance criteria **before** writing code. If behavior is ambiguous, amend the relevant document first and resolve cross-module changes with the integration owner. Keep a record of assumptions. User instructions override proposals. Earlier discussion files are historical. Update status and evidence after verification.

Ship working behavior. Fix underlying causes. No stubs, monkey patches, silent failures, disabled checks or unrelated cleanup. Do not commit secrets, installed games, extracted media or build outputs. Keep references local and outside served output. Use original or explicitly licensed production assets with provenance.

## Delegation

The primary Codex agent exclusively handles all UI and visual work, including UX, interface implementation, HUD, layouts, scene design, art direction, screenshots and visual QA. Never assign those to subagents. Read [presentation](docs/presentation.md) and [visual review](docs/visual-review.md) before any related work. The E1 console is a mechanics test harness only.

Codex owns planning, architecture, global changes, vision, UI review, conflict resolution and final gates. Prefer Claude Code MCP for nonvisual independent exploration, review, tests and scoped changes. Pass explicit cwd, readonly with 8–10 turns or write with 12–15. Dispatch independent jobs asynchronously. Give each writer exclusive files and prohibit global gates or edits outside ownership. Use isolated worktrees for overlapping work. Collect with claude_wait using wait_any=true and timeout_sec=30 when ready. Do not poll status in a loop. For failure or timeout with fallback_recommended use built-in Codex agents. Codex may handle vision, architectural judgment and strict sandbox isolation directly. Review partial_done output and resume or finish remaining work. Read transcripts only to audit a decision or raw output. Reports include at most five conclusions, modified files and checks.

Run scoped tests during work. Integration owner runs the full gate in docs/verification.md, inspects changes and reports limitations before handoff.

## Repository checkpoints

After verified milestones, commit the relevant documentation and implementation together and push to the configured origin on the working branch. Check remote history first. Never force push or stage private references. Only the integration owner performs Git writes.
