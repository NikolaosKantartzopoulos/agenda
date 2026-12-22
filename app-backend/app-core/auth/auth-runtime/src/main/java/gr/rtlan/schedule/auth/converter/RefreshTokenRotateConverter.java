package gr.rtlan.schedule.auth.converter;

import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.auth.converter.context.RotateRefreshTokenContext;
import gr.rtlan.schedule.auth.domain.RefreshToken;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface RefreshTokenRotateConverter extends Converter<RotateRefreshTokenContext, RefreshToken> {

    @Mapping(target = "id", ignore = true)
    @Mapping(target = "userAgent", ignore = true)
    @Mapping(target = "replacedByJti", ignore = true)
    @Mapping(target = "revokedAt", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Override

    RefreshToken convert(@Nullable RotateRefreshTokenContext source);
}
