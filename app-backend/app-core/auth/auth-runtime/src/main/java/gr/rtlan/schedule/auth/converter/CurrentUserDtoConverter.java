package gr.rtlan.schedule.auth.converter;

import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.auth.converter.context.CurrentUserContext;
import gr.rtlan.schedule.auth.dto.users.CurrentUserDto;

@Mapper
public interface CurrentUserDtoConverter extends Converter<CurrentUserContext, CurrentUserDto> {

    @Override
    @Mapping(target = "username", source = "user.username")
    @Mapping(target = "displayName", source = "user.displayName")
    @Mapping(target = "email", source = "user.email")
    @Mapping(target = "timezone", source = "user.timezone")
    @Mapping(target = "fitnessActive", source = "user.fitnessActive")
    @Mapping(target = "primaryColorHex", source = "user.primaryColorHex")
    @Mapping(target = "secondaryColorHex", source = "user.secondaryColorHex")
    @Mapping(target = "teams", source = "teams")
    CurrentUserDto convert(@Nullable CurrentUserContext source);
}
