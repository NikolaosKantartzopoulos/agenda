package gr.rtlan.schedule.shopping.api.errors;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum ShoppingErrorCode implements ApplicationError {

    VALIDATION_TEAM_ID_MISMATCH("Path teamId and body teamId must match", HttpStatus.BAD_REQUEST),

    CATEGORY_NOT_FOUND("Category not found", HttpStatus.NOT_FOUND),
    CATEGORY_ALREADY_EXISTS("Category name already exists", HttpStatus.CONFLICT),
    CATEGORY_NAME_REQUIRED("Category name is required", HttpStatus.BAD_REQUEST),

    SUBCATEGORY_NOT_FOUND("Subcategory not found", HttpStatus.NOT_FOUND),
    SUBCATEGORY_ALREADY_EXISTS("A subcategory with that name already exists", HttpStatus.CONFLICT),
    SUBCATEGORY_NAME_REQUIRED("Subcategory name is required", HttpStatus.BAD_REQUEST),

    ITEM_NOT_FOUND("Item not found", HttpStatus.NOT_FOUND),
    ITEM_ALREADY_EXISTS("An item with that name already exists", HttpStatus.CONFLICT),
    ITEM_NAME_REQUIRED("Item name is required", HttpStatus.BAD_REQUEST),

    VALIDATION_REQUEST_REQUIRED("Request is required", HttpStatus.BAD_REQUEST),
    VALIDATION_DISPLAY_NAME_REQUIRED("Display name is required", HttpStatus.BAD_REQUEST),

    CONCURRENT_UPDATE("Resource was updated elsewhere; refresh and try again", HttpStatus.CONFLICT);

    private final String description;
    private final HttpStatus httpStatus;

    @Override
    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
