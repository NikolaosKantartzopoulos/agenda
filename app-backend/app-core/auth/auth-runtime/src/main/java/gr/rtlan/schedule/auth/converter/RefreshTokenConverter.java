package gr.rtlan.schedule.auth.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.auth.converter.context.CreateRefreshTokenContext;
import gr.rtlan.schedule.auth.domain.RefreshToken;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface RefreshTokenConverter extends Converter<CreateRefreshTokenContext, RefreshToken> {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "replacedByJti", ignore = true)
    @Mapping(target = "revokedAt", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Override

    RefreshToken convert(@Nullable CreateRefreshTokenContext source);
}
