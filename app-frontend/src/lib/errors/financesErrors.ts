import { translate as tr } from '@/i18n/translate';
import {mapValidationUiError, NormalizedApiError} from "@/lib/errors/errorCore";

const DISPLAY_NAME_IN_USE = { get displayName() { return tr("This name is already in use."); } };
const BUDGET_ENTRY_DUPLICATE_SUBCATEGORY = {
    get subcategoryId() { return tr("An entry for this assignee already exists on the selected subcategory."); },
};

export type FinancesUiError = {
    title: string;
    description?: string;
    severity: "info" | "warning" | "error";
    fieldErrors?: Record<string, string>;
};

const fallback = (e: NormalizedApiError): FinancesUiError => ({
    title: tr("Request failed"),
    description: e.message || tr("Please try again."),
    severity: e.severity,
});

export function mapFinancesError(err: NormalizedApiError): FinancesUiError {
    const code = (err.code ?? "unknown_error").toLowerCase();
    const meta = (err.meta ?? {}) as Record<string, unknown>;

    const str = (v: unknown) => (typeof v === "string" ? v : undefined);
    const num = (v: unknown) => (typeof v === "number" ? v : undefined);

    switch (code) {
        case "validation_error":
            return mapValidationUiError(err);

        // ── generic validation
        case "team_id_invalid":
            return { title: tr("Team is missing or invalid"), severity: "warning" };
        case "validation_team_id_mismatch":
            return { title: tr("Team mismatch"), description: tr("Wrong team for this resource."), severity: "warning" };
        case "validation_missing_required_field":
            return {
                title: tr("Missing required field"),
                description: str(meta.missing) ? tr("Missing: {0}", [String(meta.missing)]) : undefined,
                severity: "warning",
            };

        // ── categories & subcategories
        case "category_already_exists":
            return {
                title: tr("Category name already exists"),
                description: tr("Choose a different name for this team."),
                severity: "warning",
                fieldErrors: DISPLAY_NAME_IN_USE,
            };
        case "category_not_found":
            return { title: tr("Category not found"), severity: "info" };
        case "category_delete_forbidden_has_transactions": {
            const n = num(meta.transactionCount);
            return {
                title: tr("Cannot delete category"),
                description:
                    typeof n === "number"
                        ? tr("It has {0} transaction{1}.", [n, n === 1 ? "" : "s"])
                        : tr("It has linked transactions."),
                severity: "error",
            };
        }
        case "subcategory_already_exists":
            return {
                title: tr("Subcategory name already exists"),
                description: tr("Choose a different name in this category."),
                severity: "warning",
                fieldErrors: DISPLAY_NAME_IN_USE,
            };
        case "subcategory_not_found":
            return { title: tr("Subcategory not found"), severity: "info" };
        case "subcategory_delete_forbidden_has_transactions": {
            const n = num(meta.transactionCount);
            return {
                title: tr("Cannot delete subcategory"),
                description:
                    typeof n === "number"
                        ? tr("It has {0} transaction{1}.", [n, n === 1 ? "" : "s"])
                        : tr("It has linked transactions."),
                severity: "error",
            };
        }
        case "subcategory_delete_forbidden_has_entries": {
            const n = num(meta.budgetEntryCount) ?? num(meta.entryCount);
            return {
                title: tr("Cannot delete subcategory"),
                description:
                    typeof n === "number"
                        ? tr("It is used by {0} budget entr{1}.", [n, n === 1 ? "y" : "ies"])
                        : tr("It is used by budget entries."),
                severity: "error",
            };
        }
        case "category_delete_forbidden_has_subcategories": {
            const n = num(meta.subcategoryCount);
            return {
                title: tr("Cannot delete category"),
                description:
                    typeof n === "number"
                        ? tr("It still has {0} subcategor{1}.", [n, n === 1 ? "y" : "ies"])
                        : tr("It still has subcategories."),
                severity: "error",
            };
        }

        // ── budget entries
        case "budget_entry_duplicate":
            return {
                title: tr("Assignee already has an entry"),
                description: tr("This subcategory already has a budget entry for that assignee."),
                severity: "warning",
                fieldErrors: BUDGET_ENTRY_DUPLICATE_SUBCATEGORY,
            };
        case "budget_entry_assignee_mismatch":
            return {
                title: tr("Invalid entry assignee"),
                description: tr("Use the subcategory owner, or Common when the subcategory is not tied to a user."),
                severity: "warning",
            };
        case "budget_entry_frequency_mismatch": {
            const required = str(meta.requiredFrequency);
            const requested = str(meta.requestedFrequency);
            return {
                title: tr("Frequency must match subcategory"),
                description:
                    required && requested
                        ? tr("This subcategory already uses {0}. You selected {1}.", [required.replace(/_/g, " ").toLowerCase(), requested.replace(/_/g, " ").toLowerCase()])
                        : tr("All budget entries on the same subcategory must share one frequency."),
                severity: "warning",
            };
        }
        case "budget_conflict_duplicate": {
            const u = str(meta.username);
            return {
                title: tr("Duplicate budget entry"),
                description: u
                    ? tr("An entry already exists for user “{0}” in this subcategory.", [u])
                    : tr("A team-level entry already exists in this subcategory."),
                severity: "warning",
            };
        }
        case "budget_delete_forbidden_has_lines": {
            const n = num(meta.lineCount);
            return {
                title: tr("Cannot delete entry"),
                description:
                    typeof n === "number"
                        ? tr("Used by {0} yearly budget line{1}.", [n, n === 1 ? "" : "s"])
                        : tr("Used by yearly budget lines."),
                severity: "error",
            };
        }
        case "budget_delete_forbidden_has_transactions": {
            const n = num(meta.transactionCount);
            return {
                title: tr("Cannot delete entry"),
                description:
                    typeof n === "number"
                        ? tr("Linked to {0} transaction{1}.", [n, n === 1 ? "" : "s"])
                        : tr("Linked to transactions."),
                severity: "error",
            };
        }
        case "budget_not_found":
            return { title: tr("Budget entry not found"), severity: "info" };

        // ── transactions
        case "transaction_not_found":
            return { title: tr("Transaction not found"), severity: "info" };
        case "transaction_team_mismatch":
        case "transaction_budget_entry_team_mismatch":
            return { title: tr("Wrong team"), description: tr("This transaction or entry belongs to another team."), severity: "warning" };
        case "transaction_invalid_date":
            return { title: tr("Invalid date"), description: tr("Use yyyy-MM-dd or a valid ISO date."), severity: "warning" };
        case "transaction_invalid_budget_entry_id":
            return { title: tr("Invalid budget entry"), severity: "warning" };
        case "transaction_budget_entry_frequency_mismatch":
            return { title: tr("Budget entry mismatch"), description: tr("Entry frequency does not match this transaction type."), severity: "warning" };

        // ── yearly budgets
        case "yearly_budget_already_exists":
            return {
                title: tr("Yearly budget already exists"),
                description: tr("This team already has a budget for that fiscal year."),
                severity: "warning",
            };
        case "yearly_budget_not_found":
            return { title: tr("Yearly budget not found"), severity: "info" };
        case "yearly_budget_line_not_found":
            return { title: tr("Yearly budget line not found"), severity: "info" };
        case "yearly_budget_line_already_exists":
            return {
                title: tr("Line already on yearly budget"),
                description: tr("That budget entry is already included in this yearly budget."),
                severity: "warning",
            };

        case "treasury_account_not_found":
            return { title: tr("Treasury account not found"), severity: "info" };
        case "treasury_account_already_exists":
            return { title: tr("Account name already exists"), severity: "warning" };
        case "compare_date_range_invalid":
            return { title: tr("Invalid date range"), description: tr("End date must be on or after start date."), severity: "warning" };
        case "monthly_expenses_months_invalid":
            return { title: tr("Invalid months value"), description: tr("Use at least 1 month."), severity: "warning" };
        case "transaction_frequency_unknown":
            return { title: tr("Invalid transaction type"), severity: "warning" };
        case "data_integrity":
            return {
                title: tr("Conflict with existing data"),
                description: err.message || tr("This change conflicts with data that was updated elsewhere."),
                severity: "warning",
            };
        case "concurrent_update":
            return {
                title: tr("Data was updated elsewhere"),
                description: tr("Refresh the page and try again."),
                severity: "warning",
            };

        default:
            return fallback(err);
    }
}
