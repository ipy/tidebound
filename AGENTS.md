# Tidebound contributor agreement

## Equal primary agents

Primary is a responsibility in the current session. Codex, Claude and other capable agents can lead on equal terms. A model name or tool never assigns rank. An agent asked to lead by the user is a primary. A worker launched for a scoped task remains a subagent for that assignment.

The active primary owns planning, architecture, cross-module decisions, review and handoff. If several primaries work concurrently, agree on file boundaries and designate one integration owner per branch. Use separate worktrees for separate branches. Hand off the base revision, task and document links, open decisions, changed paths, tests and remaining risks. Check the current worktree before taking over. Preserve uncommitted work by others.

**Visual ownership.** A primary agent personally performs UI and UX design, HUD and interface implementation, scene and artwork decisions, screenshot inspection and visual QA. Do not delegate visual work to subagents. Read [presentation](docs/presentation.md) and [visual review](docs/visual-review.md) first. The E1 console tests mechanics only.

## Documents first

1. Start at the [handbook](docs/README.md). Read the decision register, relevant system chapter, delivery task, contracts and verification guide before changing code.
2. Before implementation, refactoring, tests or tooling, document purpose, boundaries, inputs and outputs, invalid cases and acceptance evidence. Resolve ambiguity in the relevant document first. Record assumptions and distinguish proposed experiments from user decisions.
3. Write English documentation, identifiers and technical notes. Keep localized player text in catalogs. Update task status and evidence after verification. Current user instructions take precedence over earlier proposals.

Ship working behavior. Fix underlying causes. No stubs, monkey patches, silent failures, disabled checks or unrelated cleanup. Keep credentials, installed games, extracted media and build output out of version control. Keep references outside served paths. Record provenance for original or licensed art.

## Independent nonvisual work

Use available workers for independent research, review, tests and narrowly scoped implementation. Give each writer exclusive paths and scoped checks. Do not allow competing global gates, overlapping edits or worker Git writes. Report at most five conclusions, changed files and verification. The primary reviews the output and completes unfinished work.

When Claude Code MCP is available, prefer it for these tasks. Pass cwd explicitly. Use readonly with 8–10 turns or write with 12–15. Dispatch independent jobs asynchronously. Collect with claude_wait using wait_any=true and timeout_sec=30. Avoid repeated status polling. Inspect partial_done and resume or finish locally. Read transcripts only to audit decisions or raw output. When fallback_recommended is true, use the host's native workers if available. Without these tools, use equivalent host capabilities or handle the work directly. No specific provider is required to lead.

## Integration

The integration owner runs [quality gates](docs/verification.md), reviews the diff and reports limitations. Check remote history, commit verified milestones and push the working branch to origin. Never force push or include private references. Only the integration owner performs Git writes on that branch.
