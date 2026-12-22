# Yearly finance transaction export

Use this map for the read path behind `/finances/analytics/yearly-comparisons/llm`. The user chooses what to copy or download for an external AI tool and can paste a returned follow-up request into Portfolio Agenda. The app uses its own transaction API to build the follow-up export. This flow makes no model API call and writes no transaction records.

## Domain model

In `app-backend/finances/finances-runtime/src/main/java/gr/rtlan/schedule/finances/`:

| Record | Role |
| --- | --- |
| `domain/FinancialTransaction.java` | Actual record with a team, subcategory, required budget entry, optional user, amount, type and transaction timestamp. Amount is stored as a non-negative decimal. `INCOME` or `EXPENSE` carries the direction. |
| `domain/BudgetEntry.java` | Planning record with an expected annual amount, a frequency and a subcategory. The transaction's kind comes from this entry's frequency. |
| `domain/FinancialSubcategory.java` | Links the transaction to its parent financial category. The DTO derives the category ID through this relationship. |

`TransactionFrequency` maps `ongoing`, `per-year`, and `one-off` to their corresponding frequencies. These slugs select which records to read. They are separate from the income or expense type.

## Frontend through backend and back

1. **Prepare the comparison.** Under `app-frontend/src/app/(protected)/finances/analytics/yearly-comparisons/`, `useYearlyComparisons.ts` loads budget years and monthly reports. `llm/page.tsx` uses their expense rows and finance context to call `buildYearlyComparisonPackage`. The user can copy or download the result.
2. **Resolve the follow-up.** `llm/page.tsx` calls `parseTxExportResponse`, `resolveTxExportRanges`, `resolveRequestedCategoryIds` and `resolveRequestedKinds` from `_utils/yearly-comparison-llm.ts`. Unsupported category references and kinds are rejected before transaction reads. An omitted or empty kinds array selects all supported kinds.
3. **Read by kind.** `finances/_api/transactions-api.ts` calls `GET /api/v1/finances/transactions/{kind}` through the authenticated module client. The follow-up currently calls `listTransactions(kind)` without optional date bounds, so date, category and income filtering for the exported package happens in the browser after the reads.
4. **Apply the active team on the server.** `TransactionsBrowseRestApi.searchByKind` binds `@ActiveTeamId` and builds the search request. `FinancialTransactionApiImpl` delegates to `FinancialTransactionBrowseServiceImpl`, which uses `FinancialTransactionFilterConverter` to produce the filter. `FinancialTransactionQueryService.findByFilter` runs `FinancialTransactionSpecifications.byFilter` against the repository. The specification scopes the read by team and joins the budget entry to filter by frequency. `FinancialTransactionDtoConverter` returns the relationship IDs alongside the transaction fields.
5. **Build the export.** `buildTxExportResult` selects rows whose category and calendar-date text match, excludes income by default, and enriches rows with names from the finance context. Dates are compared using the first ten characters of the transaction timestamp. If adding server date bounds, check the difference between this rule and the backend converter, which creates instant bounds in the server's default zone. A row can contribute to multiple matching range totals but is counted once in the grand total. `buildTransactionLlmPackage` packages the results and context for the user to copy or download.

## Synthetic walkthrough

Use the category name `Groceries` in a synthetic category lookup. Given an ongoing expense of €24 on March 15, an ongoing income of €10 on March 20 in the same category, and an ongoing expense of €8 on April 1, use this request:

```json
{
  "followUpTransactionRequest": {
    "categoryNames": ["Groceries"],
    "transactionKinds": ["ongoing"],
    "ranges": [{ "startMonth": "2026-03", "endMonth": "2026-03" }],
    "includeIncome": false
  }
}
```

Expect one exported transaction and a €24 total. An unrecognized category should fail before a transaction list request. Change to two overlapping ranges that both contain March 15 and expect €24 in each range and €24 overall. The backend read still uses the active team selected by the authenticated session.

## Verification

- Run `npm run test:yearly-llm` in `app-frontend` for parsing, matching, filtering and package construction.
- Run `node --test scripts/transactions-api.test.cjs` there when changing transaction API arguments. These tests exercise request construction with a stubbed client.
- For a backend contract change, use the existing `FinancialTransactionIntegrationSpec` under `app-backend/app-core/webapp/src/test/groovy/`. CI runs the webapp integration suite using Testcontainers.
