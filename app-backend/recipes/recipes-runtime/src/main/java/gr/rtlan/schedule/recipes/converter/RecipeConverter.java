package gr.rtlan.schedule.recipes.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.recipes.converter.context.CreateRecipeContext;
import gr.rtlan.schedule.recipes.domain.Recipe;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface RecipeConverter extends Converter<CreateRecipeContext, Recipe> {

    @Mapping(target = "recipeId", ignore = true)
    @Mapping(target = "teamId", source = "teamId")
    @Mapping(target = "title", ignore = true)
    @Mapping(target = "ingredients", source = "request.ingredients")
    @Mapping(target = "method", source = "request.method")
    @Mapping(target = "emoji", source = "request.emoji")
    @Mapping(target = "favorite", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    Recipe convert(@Nullable CreateRecipeContext source);

    @AfterMapping
    default void applyRequest(CreateRecipeContext source, @MappingTarget Recipe target) {
        var request = source.getRequest();
        target.setTitle(request.title().trim());
        target.setFavorite(request.favorite() != null && request.favorite());
    }
}
