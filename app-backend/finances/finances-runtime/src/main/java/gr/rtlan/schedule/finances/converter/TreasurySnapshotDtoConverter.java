package gr.rtlan.schedule.finances.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;

import gr.rtlan.schedule.finances.domain.TreasurySnapshot;
import gr.rtlan.schedule.finances.dto.treasury.TreasurySnapshotDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface TreasurySnapshotDtoConverter extends Converter<TreasurySnapshot, TreasurySnapshotDto> {

    @Mapping(target = "accountId", source = "account.accountId")
    @Mapping(target = "accountDisplayName", ignore = true)
    @Mapping(target = "currencyCode", ignore = true)
    @Override

    TreasurySnapshotDto convert(@Nullable TreasurySnapshot source);

    @AfterMapping
    default void normalizeAccountFields(TreasurySnapshot source, @MappingTarget TreasurySnapshotDto target) {
        if (source.getAccount() != null) {
            target.setAccountDisplayName(safe(source.getAccount().getDisplayName()));
            target.setCurrencyCode(safe(source.getAccount().getCurrencyCode()));
        }
    }

    private static String safe(String value) {
        return value == null ? "" : value;
    }
}
