package gr.rtlan.schedule.notes.converter;

import org.mapstruct.AfterMapping;
import org.mapstruct.Mapper;
import org.mapstruct.Mapping;
import org.mapstruct.MappingTarget;
import org.mapstruct.ReportingPolicy;
import org.springframework.core.convert.converter.Converter;
import org.jspecify.annotations.Nullable;

import gr.rtlan.schedule.notes.converter.context.CreateNoteFolderContext;
import gr.rtlan.schedule.notes.domain.NoteFolder;

@Mapper(unmappedTargetPolicy = ReportingPolicy.IGNORE)
public interface NoteFolderConverter extends Converter<CreateNoteFolderContext, NoteFolder> {

    @Mapping(target = "uuid", ignore = true)
    @Mapping(target = "teamId", source = "teamId")
    @Mapping(target = "title", ignore = true)
    @Mapping(target = "entries", ignore = true)
    @Mapping(target = "createdAt", ignore = true)
    @Mapping(target = "updatedAt", ignore = true)
    @Override
    NoteFolder convert(@Nullable CreateNoteFolderContext source);

    @AfterMapping
    default void applyContext(CreateNoteFolderContext source, @MappingTarget NoteFolder target) {
        target.setTitle(source.getTitle().trim());
    }
}
