---
name: review-finance-export
description: Trace and verify Portfolio Agenda yearly finance comparisons and pasted follow-up transaction exports, 
  from request parsing through the active-team transaction API to the filtered package. 
  Use for changes or regressions in that flow.
---

# Review yearly finance exports

1. Read `docs/finance-transaction-export.md` from the repository root. Start with the requested change and trace only the affected steps. For a transaction read, confirm the DTO and active-team specification in addition to the frontend filter.
2. Derive a synthetic request and expected rows or totals. Check the boundaries relevant to the change, such as unknown categories, frequency versus income or expense, inclusive dates, and overlapping ranges. If moving filters into the API, compare its date zone with the browser's timestamp-text comparison.
3. Use the existing tests. From `app-frontend`, run `npm run test:yearly-llm`. Also run `node --test scripts/transactions-api.test.cjs` for frontend transaction API changes. Consult the integration spec in the flow map for backend changes.
4. Report the source path, expected and actual behavior, and verification results. For an authorized fix, preserve valid pasted formats, active-team scope, and user control over sharing. Add a focused regression case when the existing suite misses the changed behavior.

Use synthetic data and follow `AGENTS.md` for verification. A review can be done without writing records, visiting the app, or sending data to an external AI tool.
