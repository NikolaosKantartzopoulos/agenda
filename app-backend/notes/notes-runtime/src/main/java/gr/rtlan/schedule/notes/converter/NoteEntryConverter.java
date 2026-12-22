package gr.rtlan.schedule.notes.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.notes.converter.context.CreateNoteEntryContext;
import gr.rtlan.schedule.notes.domain.NoteEntry;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface NoteEntryConverter extends Converter<CreateNoteEntryContext, NoteEntry> {

    @Mapping(target = "uuid", ignore = true)
    @Mapping(target = "teamId", source = "teamId")
    @Mapping(target = "title", ignore = true)
    @Mapping(target = "body", source = "request.body")
    @Mapping(target = "teamWideVisibility", ignore = true)
    @Mapping(target = "folder", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    NoteEntry convert(@Nullable CreateNoteEntryContext source);

    @AfterMapping
    default void applyRequest(CreateNoteEntryContext source, @MappingTarget NoteEntry target) {
        var request = source.getRequest();
        target.setTitle(request.title().trim());
        target.setTeamWideVisibility(request.teamWideVisibility() != null && request.teamWideVisibility());
    }
}
