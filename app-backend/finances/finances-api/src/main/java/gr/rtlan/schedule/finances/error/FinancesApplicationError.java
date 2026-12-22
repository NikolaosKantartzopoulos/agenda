package gr.rtlan.schedule.finances.error;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum FinancesApplicationError implements ApplicationError {

    CATEGORY_NOT_FOUND("Category not found", HttpStatus.NOT_FOUND),
    CATEGORY_ALREADY_EXISTS("Category name already exists", HttpStatus.CONFLICT),
    CATEGORY_NAME_REQUIRED("Category name is required", HttpStatus.BAD_REQUEST),
    CATEGORY_DELETE_FORBIDDEN_HAS_SUBCATS("Cannot delete a category that still has subcategories", HttpStatus.CONFLICT),
    CATEGORY_DELETE_FORBIDDEN_HAS_TRANSACTIONS("Cannot delete a category that has transactions", HttpStatus.CONFLICT),

    SUBCATEGORY_NOT_FOUND("Subcategory not found", HttpStatus.NOT_FOUND),
    SUBCATEGORY_NAME_REQUIRED("Subcategory name is required", HttpStatus.BAD_REQUEST),
    SUBCATEGORY_ALREADY_EXISTS("A subcategory with that name already exists", HttpStatus.CONFLICT),
    SUBCATEGORY_DELETE_FORBIDDEN_HAS_ENTRIES("Cannot delete a subcategory that has budget entries", HttpStatus.CONFLICT),
    SUBCATEGORY_DELETE_FORBIDDEN_HAS_TRANSACTIONS("Cannot delete a subcategory that has transactions", HttpStatus.CONFLICT),
    SUBCATEGORY_MOVE_FORBIDDEN("You are not allowed to move this subcategory", HttpStatus.FORBIDDEN),

    BUDGET_NOT_FOUND("Budget entry not found", HttpStatus.NOT_FOUND),
    BUDGET_CONFLICT_DUPLICATE("A similar budget entry already exists", HttpStatus.CONFLICT),
    BUDGET_UPDATE_FORBIDDEN("You are not allowed to update this budget entry", HttpStatus.FORBIDDEN),
    BUDGET_DELETE_FORBIDDEN_HAS_LINES("Cannot delete a budget entry that is used by yearly budget lines", HttpStatus.CONFLICT),
    BUDGET_DELETE_FORBIDDEN_HAS_TRANSACTIONS("Cannot delete a budget entry that is referenced by transactions", HttpStatus.CONFLICT),
    BUDGET_ENTRY_DUPLICATE("This subcategory already has a budget entry for that assignee", HttpStatus.CONFLICT),
    BUDGET_ENTRY_ASSIGNEE_NOT_FOUND("Budget entry assignee not found", HttpStatus.BAD_REQUEST),
    BUDGET_ENTRY_ASSIGNEE_MISMATCH("Budget entry assignee must match the subcategory owner, or Common when untied", HttpStatus.BAD_REQUEST),
    BUDGET_ENTRY_FREQUENCY_MISMATCH("All budget entries on a subcategory must use the same frequency", HttpStatus.BAD_REQUEST),
    TEAM_ID_INVALID("Invalid team id", HttpStatus.BAD_REQUEST),
    VALIDATION_TEAM_ID_MISMATCH("Team id mismatch", HttpStatus.BAD_REQUEST),

    YEARLY_BUDGET_ALREADY_EXISTS("Yearly budget already exists", HttpStatus.CONFLICT),
    YEARLY_BUDGET_NOT_FOUND("Yearly budget not found", HttpStatus.NOT_FOUND),
    YEARLY_BUDGET_LINE_NOT_FOUND("Yearly budget line not found", HttpStatus.NOT_FOUND),
    YEARLY_BUDGET_LINE_ALREADY_EXISTS("This budget entry is already on the yearly budget", HttpStatus.CONFLICT),
    REPORT_BUDGET_MISSING_FOR_YEARS("A yearly budget is required for the selected years", HttpStatus.UNPROCESSABLE_ENTITY),

    VALIDATION_AMOUNT_NON_NEGATIVE("Amount must be non-negative", HttpStatus.BAD_REQUEST),
    VALIDATION_FISCAL_YEAR_OUT_OF_RANGE("Fiscal year is out of valid range", HttpStatus.BAD_REQUEST),
    TEAM_FORBIDDEN_NOT_MEMBER("You are not a member of that team", HttpStatus.FORBIDDEN),
    TEAM_FORBIDDEN_NOT_ADMIN("Only team admins can perform this action", HttpStatus.FORBIDDEN),
    VALIDATION_INVALID_COLOR("Invalid color value", HttpStatus.BAD_REQUEST),
    VALIDATION_MISSING_REQUIRED_FIELD("Missing required field", HttpStatus.BAD_REQUEST),
    VALIDATION_DISPLAY_NAME_REQUIRED("Display name is required", HttpStatus.BAD_REQUEST),

    TRANSACTION_NOT_FOUND("Transaction not found", HttpStatus.NOT_FOUND),
    TRANSACTION_TEAM_MISMATCH("Transaction does not belong to this team", HttpStatus.BAD_REQUEST),
    TRANSACTION_INVALID_DATE("Invalid transaction date", HttpStatus.BAD_REQUEST),
    TRANSACTION_INVALID_BUDGET_ENTRY_ID("Invalid budget entry id", HttpStatus.BAD_REQUEST),
    TRANSACTION_BUDGET_ENTRY_TEAM_MISMATCH("Budget entry does not belong to this team", HttpStatus.BAD_REQUEST),
    TRANSACTION_BUDGET_ENTRY_FREQUENCY_MISMATCH("Budget entry frequency mismatch", HttpStatus.BAD_REQUEST),
    TRANSACTION_FREQUENCY_UNKNOWN("Unknown transaction frequency", HttpStatus.BAD_REQUEST),
    FINANCES_TEAM_NOT_FOUND("Team not found", HttpStatus.NOT_FOUND),

    TREASURY_ACCOUNT_NOT_FOUND("Treasury account not found", HttpStatus.NOT_FOUND),
    TREASURY_ACCOUNT_ALREADY_EXISTS("An account with this name already exists in the team", HttpStatus.CONFLICT),
    TREASURY_OWNER_NOT_FOUND("Owner username not found", HttpStatus.BAD_REQUEST),
    TREASURY_UNKNOWN_ACCOUNT_IDS("Unknown treasury account ids", HttpStatus.BAD_REQUEST),
    TREASURY_ACCOUNT_TEAM_MISMATCH("Treasury account does not belong to this team", HttpStatus.BAD_REQUEST),

    COMPARE_DATE_RANGE_INVALID("toDate must be on or after fromDate", HttpStatus.BAD_REQUEST),
    MONTHLY_EXPENSES_MONTHS_INVALID("months must be >= 1", HttpStatus.BAD_REQUEST),

    CONCURRENT_UPDATE("Resource was updated elsewhere; refresh and try again", HttpStatus.CONFLICT);

    private final String description;
    private final HttpStatus httpStatus;
}
