package gr.rtlan.schedule.recipes.api.errors;

import gr.rtlan.schedule.common.exceptions.ApplicationException;

public class RecipesException extends ApplicationException {

    public RecipesException(RecipesErrorCode code) {
        super(code);
    }

    public RecipesException(RecipesErrorCode code, String userMessage) {
        super(code, userMessage);
    }

    public static RecipesException of(RecipesErrorCode code) {
        return new RecipesException(code);
    }

    public static RecipesException of(RecipesErrorCode code, String userMessage) {
        return new RecipesException(code, userMessage);
    }

    public RecipesErrorCode getCode() {
        return (RecipesErrorCode) getError();
    }
}
