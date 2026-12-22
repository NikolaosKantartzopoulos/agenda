# Codex setup

Open Portfolio Agenda as a Codex project. [AGENTS.md](../AGENTS.md) has the repository map, verification instructions and operation boundaries.

| File | When it applies |
| --- | --- |
| [Backend module skill](../.agents/skills/design-backend-module/SKILL.md) | Invoke with `$design-backend-module` to design or review a backend module using the Finances API/runtime split and package layout. |
| [Finance export skill](../.agents/skills/review-finance-export/SKILL.md) | Invoke with `$review-finance-export` to trace a yearly finance follow-up, review a change, or reproduce a regression with synthetic data. |
| [Hook configuration](../.codex/hooks.json) and [handler](../.codex/hooks/check-finance-export.mjs) | After Codex uses `apply_patch` on a yearly comparison file or transaction API file, the handler runs the matching frontend suite using the installed dependencies. It reports failure or missing TypeScript and stays quiet on success. |
| [Command rule](../.codex/rules/portfolio-agenda.rules) | A matching direct `git push` command requires approval when Codex requests outside-sandbox execution. Repository authorization still applies to publishing. |

## Try the finance workflow

In the Codex CLI, trust the project to load its `.codex/` configuration. Use `/skills` to confirm that the finance skill is visible. Review the hook definition and handler, then use `/hooks` to trust the definition before trying it. Use a disposable checkout to demonstrate edits.

> Use $review-finance-export to trace the synthetic March Groceries request in docs/finance-transaction-export.md. Explain where the active team and kind are enforced, where income is excluded, and run the focused frontend tests.

Make a relevant patch to exercise the hook in that checkout. A documentation-only patch should skip the suites. Run these commands from the repository root to verify the finance checks and the command rule directly:

```sh
(cd app-frontend && node --test scripts/yearly-comparison-llm.test.cjs scripts/transactions-api.test.cjs)
codex execpolicy check --pretty --rules .codex/rules/portfolio-agenda.rules -- git push origin main
```

The policy command evaluates the push prefix without executing it. The hook is local feedback for supported patch calls. The frontend CI job runs `npm test` regardless of how files were edited.
