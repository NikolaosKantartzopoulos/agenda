package gr.rtlan.schedule.finances.converter.context;

import gr.rtlan.schedule.finances.repo.proj.CompareRowRaw;
import lombok.Getter;
import lombok.RequiredArgsConstructor;

@Getter
@RequiredArgsConstructor
public class CompareRowContext {

    private final CompareRowRaw row;
}
