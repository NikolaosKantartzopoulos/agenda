package gr.rtlan.schedule.health.service;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

import org.springframework.dao.OptimisticLockingFailureException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.health.dto.DailyLogRequest;
import gr.rtlan.schedule.health.dto.DailyLogResponse;
import gr.rtlan.schedule.health.api.errors.HealthErrorCode;
import gr.rtlan.schedule.health.api.errors.HealthException;
import gr.rtlan.schedule.health.converter.context.CreateHealthDailyLogContext;
import gr.rtlan.schedule.health.domain.HealthDailyLog;
import gr.rtlan.schedule.health.domain.HealthDailyLogId;
import gr.rtlan.schedule.health.mapper.HealthDailyLogMapper;
import gr.rtlan.schedule.health.repo.HealthDailyLogRepository;
import gr.rtlan.schedule.health.validator.HealthDailyLogPathDateContext;
import gr.rtlan.schedule.health.validator.HealthDailyLogPathDateValidator;
import gr.rtlan.schedule.health.validator.HealthLogDateRangeContext;
import gr.rtlan.schedule.health.validator.HealthLogDateRangeValidator;
import gr.rtlan.schedule.health.validator.UniqueHealthDailyLogContext;
import gr.rtlan.schedule.health.validator.UniqueHealthDailyLogValidator;
import lombok.RequiredArgsConstructor;
import org.springframework.core.convert.ConversionService;

@Service
@RequiredArgsConstructor
public class HealthDailyLogServiceImpl implements HealthDailyLogService {

    private final HealthDailyLogRepository repository;
    private final AgendaApplicationTeamRepository teamRepo;
    private final ConversionService conversionService;
    private final HealthLogDateRangeValidator healthLogDateRangeValidator;
    private final UniqueHealthDailyLogValidator uniqueHealthDailyLogValidator;
    private final HealthDailyLogPathDateValidator healthDailyLogPathDateValidator;

    @Override
    @Transactional(readOnly = true)
    public DailyLogResponse getByDate(UUID teamId, String username, LocalDate logDate) {
        return repository.findByIdTeamIdAndIdUsernameAndIdLogDate(teamId, username, logDate)
            .map(HealthDailyLogMapper::toResponse)
            .orElseThrow(() -> HealthException.of(HealthErrorCode.DAILY_LOG_NOT_FOUND));
    }

    @Override
    @Transactional(readOnly = true)
    public List<DailyLogResponse> getByDateRange(UUID teamId, String username, LocalDate from, LocalDate to) {
        healthLogDateRangeValidator.validate(new HealthLogDateRangeContext(from, to));
        return repository
            .findByIdTeamIdAndIdUsernameAndIdLogDateBetweenOrderByIdLogDateAsc(teamId, username, from, to)
            .stream()
            .map(HealthDailyLogMapper::toResponse)
            .toList();
    }

    @Override
    @Transactional
    public DailyLogResponse create(UUID teamId, String username, DailyLogRequest request) {
        teamRepo.findById(teamId)
            .orElseThrow(() -> HealthException.of(HealthErrorCode.TEAM_NOT_FOUND));
        uniqueHealthDailyLogValidator.validate(
            new UniqueHealthDailyLogContext(teamId, username, request.logDate())
        );
        HealthDailyLog saved = repository.saveAndFlush(conversionService.convert(
            new CreateHealthDailyLogContext(teamId, username, request), HealthDailyLog.class));
        return HealthDailyLogMapper.toResponse(saved);
    }

    @Override
    @Transactional
    public DailyLogResponse replace(UUID teamId, String username, LocalDate logDate, DailyLogRequest request) {
        healthDailyLogPathDateValidator.validate(
            new HealthDailyLogPathDateContext(logDate, request.logDate())
        );
        HealthDailyLog entity = repository
            .findById(new HealthDailyLogId(teamId, username, logDate))
            .orElseThrow(() -> HealthException.of(HealthErrorCode.DAILY_LOG_NOT_FOUND));
        if (request.version() != null && !request.version().equals(entity.getVersion())) {
            throw HealthException.of(HealthErrorCode.DAILY_LOG_CHANGED);
        }
        HealthDailyLogMapper.applyAll(entity, request);
        try {
            return HealthDailyLogMapper.toResponse(repository.saveAndFlush(entity));
        } catch (OptimisticLockingFailureException ex) {
            throw HealthException.of(HealthErrorCode.DAILY_LOG_CHANGED);
        }
    }

    @Override
    @Transactional
    public void delete(UUID teamId, String username, LocalDate logDate) {
        HealthDailyLog entity = repository
            .findById(new HealthDailyLogId(teamId, username, logDate))
            .orElseThrow(() -> HealthException.of(HealthErrorCode.DAILY_LOG_NOT_FOUND));
        repository.delete(entity);
    }

}
