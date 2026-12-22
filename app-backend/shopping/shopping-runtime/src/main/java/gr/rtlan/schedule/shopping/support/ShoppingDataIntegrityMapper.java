package gr.rtlan.schedule.shopping.support;

import gr.rtlan.schedule.shopping.api.errors.ShoppingErrorCode;
import gr.rtlan.schedule.shopping.api.errors.ShoppingException;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;

import java.util.Locale;
import java.util.Map;
import java.util.Optional;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

public final class ShoppingDataIntegrityMapper {

    private static final Pattern PG_UNIQUE_CONSTRAINT = Pattern.compile(
        "unique constraint \"([^\"]+)\"",
        Pattern.CASE_INSENSITIVE
    );

    private static final Map<String, ShoppingErrorCode> BY_CONSTRAINT = Map.of(
        "uq_shopping_category_name_per_team_ci", ShoppingErrorCode.CATEGORY_ALREADY_EXISTS,
        "uq_category_per_team", ShoppingErrorCode.CATEGORY_ALREADY_EXISTS,
        "uq_shopping_subcat_name_per_category_ci", ShoppingErrorCode.SUBCATEGORY_ALREADY_EXISTS,
        "uq_subcat_per_cat", ShoppingErrorCode.SUBCATEGORY_ALREADY_EXISTS,
        "uq_shopping_item_name_per_subcategory_ci", ShoppingErrorCode.ITEM_ALREADY_EXISTS,
        "uq_item_per_sub", ShoppingErrorCode.ITEM_ALREADY_EXISTS
    );

    private ShoppingDataIntegrityMapper() {}

    public static Optional<ShoppingErrorCode> map(DataIntegrityViolationException ex) {
        if (ex == null) {
            return Optional.empty();
        }
        return constraintName(ex).map(name -> name.toLowerCase(Locale.ROOT)).map(BY_CONSTRAINT::get);
    }

    public static ShoppingException toShoppingException(DataIntegrityViolationException ex) {
        return ShoppingException.of(map(ex).orElseThrow(() -> ex));
    }

    private static Optional<String> constraintName(DataIntegrityViolationException ex) {
        Throwable cause = ex.getCause();
        while (cause != null) {
            if (cause instanceof ConstraintViolationException cve && cve.getConstraintName() != null) {
                return Optional.of(cve.getConstraintName());
            }
            cause = cause.getCause();
        }
        String message = ex.getMostSpecificCause() != null
            ? ex.getMostSpecificCause().getMessage()
            : ex.getMessage();
        if (message == null) {
            return Optional.empty();
        }
        Matcher matcher = PG_UNIQUE_CONSTRAINT.matcher(message);
        if (matcher.find()) {
            return Optional.of(matcher.group(1));
        }
        return Optional.empty();
    }
}
