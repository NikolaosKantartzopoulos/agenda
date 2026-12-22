package gr.rtlan.schedule.info.service;

import java.time.Instant;
import java.time.ZoneId;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.info.api.errors.InfoErrorCode;
import gr.rtlan.schedule.info.api.errors.InfoException;
import gr.rtlan.schedule.info.dto.FruitsAndVegetablesSeasonDto;
import gr.rtlan.schedule.info.dto.InfoSeasonsCapabilitiesDto;
import gr.rtlan.schedule.info.domain.FruitsAndVegetablesSeason;
import gr.rtlan.schedule.info.mapper.SeasonMapper;
import gr.rtlan.schedule.info.repo.FruitsAndVegetablesSeasonRepository;
import gr.rtlan.schedule.info.security.InfoSeasonsAdminAuthorization;
import gr.rtlan.schedule.info.validator.UniqueInfoSeasonEntryValidator;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class FruitsAndVegetablesSeasonsServiceImpl implements FruitsAndVegetablesSeasonsService {

    private static final ZoneId SEASON_ZONE = ZoneId.of("Europe/Athens");

    private final FruitsAndVegetablesSeasonRepository repository;
    private final SeasonMapper seasonMapper;
    private final InfoSeasonsAdminAuthorization seasonsAdminAuthorization;
    private final UniqueInfoSeasonEntryValidator uniqueInfoSeasonEntryValidator;

    @Override
    public List<FruitsAndVegetablesSeasonDto> getAllEntries() {
        return repository.findAll().stream().map(seasonMapper::toDto).toList();
    }

    @Override
    public FruitsAndVegetablesSeasonDto getByName(String name) {
        return repository.findById(name)
            .map(seasonMapper::toDto)
            .orElseThrow(() -> InfoException.of(InfoErrorCode.INFO_ENTRY_NOT_FOUND, name));
    }

    @Override
    public List<FruitsAndVegetablesSeasonDto> getInSeasonWindow(int windowDays) {
        return getInSeasonWindow(windowDays, Instant.now());
    }

    List<FruitsAndVegetablesSeasonDto> getInSeasonWindow(int windowDays, Instant referenceTime) {
        ZonedDateTime now = referenceTime.atZone(SEASON_ZONE);
        ZonedDateTime windowStart = now.minusDays(windowDays);
        ZonedDateTime windowEnd = now.plusDays(windowDays);
        List<FruitsAndVegetablesSeasonDto> seasons = new ArrayList<>();

        for (FruitsAndVegetablesSeason entry : repository.findAll()) {
            ZonedDateTime storedStart = entry.getSeasonStartDate().atZone(SEASON_ZONE);
            ZonedDateTime storedEnd = entry.getSeasonEndDate().atZone(SEASON_ZONE);
            int yearShift = now.getYear() - storedStart.getYear();
            if (storedStart.plusYears(yearShift).isAfter(now)) {
                yearShift--;
            }

            // Shift both endpoints together to keep winter seasons across New Year.
            ZonedDateTime start = storedStart.plusYears(yearShift);
            ZonedDateTime end = storedEnd.plusYears(yearShift);
            ZonedDateTime nextStart = storedStart.plusYears(yearShift + 1);
            if (end.isBefore(now) && !nextStart.isAfter(windowEnd)) {
                start = nextStart;
                end = storedEnd.plusYears(yearShift + 1);
            }

            if (!end.isBefore(windowStart) && !start.isAfter(windowEnd)) {
                FruitsAndVegetablesSeasonDto season = seasonMapper.toDto(entry);
                season.setSeasonStartDate(start.toInstant());
                season.setSeasonEndDate(end.toInstant());
                seasons.add(season);
            }
        }
        return seasons;
    }

    @Override
    @Transactional
    public FruitsAndVegetablesSeasonDto create(FruitsAndVegetablesSeasonDto body) {
        seasonsAdminAuthorization.requireAdmin();
        FruitsAndVegetablesSeason entity = seasonMapper.toEntity(body);
        uniqueInfoSeasonEntryValidator.validate(entity.getName());
        return seasonMapper.toDto(repository.save(entity));
    }

    @Override
    @Transactional
    public FruitsAndVegetablesSeasonDto update(String name, FruitsAndVegetablesSeasonDto body) {
        seasonsAdminAuthorization.requireAdmin();
        FruitsAndVegetablesSeason existing = repository.findById(name)
            .orElseThrow(() -> InfoException.of(InfoErrorCode.INFO_ENTRY_NOT_FOUND, name));

        FruitsAndVegetablesSeason updated = seasonMapper.toEntity(body);
        existing.setNameGr(updated.getNameGr());
        existing.setSeasonStartDate(updated.getSeasonStartDate());
        existing.setSeasonEndDate(updated.getSeasonEndDate());

        return seasonMapper.toDto(repository.save(existing));
    }

    @Override
    @Transactional
    public void delete(String name) {
        seasonsAdminAuthorization.requireAdmin();
        if (!repository.existsById(name)) {
            throw InfoException.of(InfoErrorCode.INFO_ENTRY_NOT_FOUND, name);
        }
        repository.deleteById(name);
    }

    @Override
    public InfoSeasonsCapabilitiesDto capabilities(String username) {
        return new InfoSeasonsCapabilitiesDto(seasonsAdminAuthorization.isAdmin(username));
    }
}
