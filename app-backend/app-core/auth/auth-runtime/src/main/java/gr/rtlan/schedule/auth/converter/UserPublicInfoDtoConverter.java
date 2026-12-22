package gr.rtlan.schedule.auth.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.auth.domain.AgendaApplicationUser;
import gr.rtlan.schedule.auth.dto.users.UserPublicInfoDto;

@Mapper
public interface UserPublicInfoDtoConverter extends Converter<AgendaApplicationUser, UserPublicInfoDto> {

    @Override
    UserPublicInfoDto convert(@Nullable AgendaApplicationUser source);
}
