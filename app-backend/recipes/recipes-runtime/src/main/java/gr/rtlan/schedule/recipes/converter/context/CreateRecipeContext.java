package gr.rtlan.schedule.recipes.converter.context;

import java.util.UUID;

import gr.rtlan.schedule.recipes.dto.RecipeWriteRequest;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CreateRecipeContext {

    private final UUID teamId;
    private final RecipeWriteRequest request;
}
