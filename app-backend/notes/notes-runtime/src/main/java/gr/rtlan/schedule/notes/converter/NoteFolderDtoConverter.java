package gr.rtlan.schedule.notes.converter;

import org.mapstruct.Mapper;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.notes.domain.NoteFolder;
import gr.rtlan.schedule.notes.dto.NoteFolderDto;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface NoteFolderDtoConverter extends Converter<NoteFolder, NoteFolderDto> {

    @Override
    NoteFolderDto convert(@Nullable NoteFolder source);
}
