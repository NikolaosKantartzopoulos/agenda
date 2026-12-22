package gr.rtlan.schedule.targets.service;

import gr.rtlan.schedule.targets.dto.CreateTargetRequest;
import gr.rtlan.schedule.targets.dto.TargetDto;
import gr.rtlan.schedule.targets.dto.UpdateEmojiRequest;
import gr.rtlan.schedule.targets.dto.UpdateTargetDescriptionRequest;
import gr.rtlan.schedule.targets.enums.TargetPeriod;
import gr.rtlan.schedule.targets.error.TargetsApplicationError;
import gr.rtlan.schedule.targets.exception.TargetsException;
import gr.rtlan.schedule.targets.converter.context.CreateTargetContext;
import gr.rtlan.schedule.targets.domain.Target;
import gr.rtlan.schedule.targets.mapper.TargetMapper;
import gr.rtlan.schedule.targets.repo.TargetRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.util.StringUtils;

import java.time.DayOfWeek;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class TargetServiceImpl implements TargetService {

    private static final int SUCCESS_DATES_WINDOW_DAYS = 30;

    private final TargetRepository repository;
    private final ConversionService conversionService;

    @Override
    public List<TargetDto> getAllTargets(UUID teamId, String userId, String periodParam, LocalDate dateFrom) {
        TargetPeriod period = TargetPeriodParser.mapPeriod(periodParam);
        LocalDate effectiveFrom = (dateFrom != null)
            ? dateFrom
            : LocalDate.now().minusDays(30);

        List<Target> targets = (period != null)
            ? repository.findByTeamIdAndUsernameAndPeriodAndFailedAtIsNull(teamId, userId, period)
            : repository.findByTeamIdAndUsernameAndFailedAtIsNull(teamId, userId);

        return targets.stream()
            .filter(target -> target.getPeriod() != TargetPeriod.WEEKLY)
            .filter(target -> !isCompletedLongTerm(target))
            .map(target -> TargetMapper.toDtoFilteredByDateFrom(target, effectiveFrom))
            .toList();
    }

    @Override
    public List<TargetDto> getFailedLongTermTargets(UUID teamId, String userId) {
        return repository
            .findByTeamIdAndUsernameAndPeriodAndFailedAtIsNotNull(teamId, userId, TargetPeriod.LONG_TERM)
            .stream()
            .sorted(Comparator.comparing(Target::getFailedAt, Comparator.nullsLast(Comparator.reverseOrder())))
            .map(TargetMapper::toDto)
            .toList();
    }

    @Override
    public List<TargetDto> getCompletedLongTermTargets(UUID teamId, String userId) {
        return repository
            .findByTeamIdAndUsernameAndPeriodAndFailedAtIsNull(teamId, userId, TargetPeriod.LONG_TERM)
            .stream()
            .filter(this::isCompletedLongTerm)
            .sorted(Comparator.comparing(
                this::latestSuccessDate,
                Comparator.nullsLast(Comparator.reverseOrder())
            ))
            .map(TargetMapper::toDto)
            .toList();
    }

    @Override
    public TargetDto getTargetById(UUID teamId, String userId, UUID id) {
        Target target = load(id, teamId, userId);
        return TargetMapper.toDto(target);
    }

    @Override
    @Transactional
    public TargetDto createTarget(UUID teamId, String userId, CreateTargetRequest request) {
        TargetPeriod period = TargetPeriodParser.requireActivePeriod(request.period());

        String emoji = request.emoji();
        if (!StringUtils.hasText(emoji)) {
            emoji = "🏆";
        }

        Target target = conversionService.convert(new CreateTargetContext(
            teamId,
            userId,
            request.description().trim(),
            period,
            emoji
        ), Target.class);

        Target saved = repository.save(target);
        return TargetMapper.toDto(saved);
    }

    @Override
    @Transactional
    public TargetDto markComplete(UUID teamId, String userId, UUID id, LocalDate explicitDate) {
        Target target = loadActive(id, teamId, userId);

        LocalDate baseDate = (explicitDate != null) ? explicitDate : LocalDate.now();

        LocalDate dateToStore = switch (target.getPeriod()) {
            case DAILY -> baseDate;
            case WEEKLY -> mostRecentMonday(baseDate);
            case LONG_TERM -> baseDate;
        };

        List<LocalDate> dates = new ArrayList<>(target.getSuccessDates());

        if (target.getPeriod() == TargetPeriod.LONG_TERM) {
            dates = new ArrayList<>();
            dates.add(dateToStore);
        } else {
            if (!dates.contains(dateToStore)) {
                dates.add(dateToStore);
            }
        }

        dates = pruneOldSuccessDates(target.getPeriod(), dates, baseDate);

        target.setSuccessDates(dates);
        Target saved = repository.save(target);
        return TargetMapper.toDto(saved);
    }

    @Override
    @Transactional
    public TargetDto removeDate(UUID teamId, String userId, UUID id, LocalDate date) {
        Target target = load(id, teamId, userId);
        if (target.isFailed()) {
            throw new TargetsException(TargetsApplicationError.TARGET_FAILED_LOCKED);
        }

        LocalDate keyToRemove = switch (target.getPeriod()) {
            case DAILY -> date;
            case WEEKLY -> mostRecentMonday(date);
            case LONG_TERM -> date;
        };

        List<LocalDate> dates = target.getSuccessDates().stream()
            .filter(successDate -> !successDate.equals(keyToRemove))
            .collect(Collectors.toCollection(ArrayList::new));

        target.setSuccessDates(dates);
        Target saved = repository.save(target);
        return TargetMapper.toDto(saved);
    }

    @Override
    @Transactional
    public TargetDto updateDescription(UUID teamId, String userId, UUID id, UpdateTargetDescriptionRequest request) {
        Target target = loadActive(id, teamId, userId);
        target.setDescription(request.description().trim());

        Target saved = repository.save(target);
        return TargetMapper.toDto(saved);
    }

    @Override
    @Transactional
    public TargetDto updateEmoji(UUID teamId, String userId, UUID id, UpdateEmojiRequest request) {
        Target target = loadActive(id, teamId, userId);

        String emoji = request.emoji();
        if (!StringUtils.hasText(emoji)) {
            emoji = "🏆";
        }

        target.setEmoji(emoji);
        Target saved = repository.save(target);
        return TargetMapper.toDto(saved);
    }

    @Override
    @Transactional
    public TargetDto markFailed(UUID teamId, String userId, UUID id) {
        Target target = load(id, teamId, userId);
        if (target.getPeriod() != TargetPeriod.LONG_TERM) {
            throw new TargetsException(TargetsApplicationError.TARGET_LONGTERM_ONLY);
        }
        if (target.isFailed()) {
            return TargetMapper.toDto(target);
        }
        target.setFailedAt(LocalDateTime.now());
        Target saved = repository.save(target);
        return TargetMapper.toDto(saved);
    }

    @Override
    @Transactional
    public void deleteTargetRow(UUID teamId, String userId, UUID id) {
        Target target = load(id, teamId, userId);
        repository.delete(target);
    }

    private List<LocalDate> pruneOldSuccessDates(TargetPeriod period, List<LocalDate> dates, LocalDate referenceDate) {
        if (period == TargetPeriod.LONG_TERM) {
            return dates;
        }

        LocalDate cutoff = referenceDate.minusDays(SUCCESS_DATES_WINDOW_DAYS);

        return dates.stream()
            .filter(date -> !date.isBefore(cutoff))
            .distinct()
            .sorted()
            .collect(Collectors.toCollection(ArrayList::new));
    }

    private Target load(UUID id, UUID teamId, String userId) {
        return repository.findByIdAndTeamIdAndUsername(id, teamId, userId)
            .orElseThrow(() -> new TargetsException(TargetsApplicationError.TARGET_NOT_FOUND));
    }

    private Target loadActive(UUID id, UUID teamId, String userId) {
        Target target = load(id, teamId, userId);
        if (target.isFailed()) {
            throw new TargetsException(TargetsApplicationError.TARGET_FAILED_LOCKED);
        }
        if (isCompletedLongTerm(target)) {
            throw new TargetsException(TargetsApplicationError.TARGET_COMPLETED_LOCKED);
        }
        return target;
    }

    private boolean isCompletedLongTerm(Target target) {
        return target.getPeriod() == TargetPeriod.LONG_TERM && !target.getSuccessDates().isEmpty();
    }

    private LocalDate latestSuccessDate(Target target) {
        return target.getSuccessDates().stream().max(LocalDate::compareTo).orElse(null);
    }

    private LocalDate mostRecentMonday(LocalDate today) {
        LocalDate date = today;
        while (date.getDayOfWeek() != DayOfWeek.MONDAY) {
            date = date.minusDays(1);
        }
        return date;
    }
}
