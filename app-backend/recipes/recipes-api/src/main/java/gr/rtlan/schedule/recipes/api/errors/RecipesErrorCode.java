package gr.rtlan.schedule.recipes.api.errors;

import org.springframework.http.HttpStatus;

import gr.rtlan.schedule.common.error.ApplicationError;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public enum RecipesErrorCode implements ApplicationError {

    RECIPE_NOT_FOUND("Recipe not found", HttpStatus.NOT_FOUND);

    private final String description;
    private final HttpStatus httpStatus;

    @Override
    public HttpStatus getHttpStatus() {
        return httpStatus;
    }
}
