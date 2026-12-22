package gr.rtlan.schedule.health.service;

import java.math.BigDecimal;
import java.util.List;
import java.util.Objects;
import java.util.UUID;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import gr.rtlan.schedule.auth.repository.AgendaApplicationTeamRepository;
import gr.rtlan.schedule.health.api.errors.HealthErrorCode;
import gr.rtlan.schedule.health.api.errors.HealthException;
import gr.rtlan.schedule.health.dto.FillFoodEntryNutritionRequest;
import gr.rtlan.schedule.health.dto.FoodEntryDto;
import gr.rtlan.schedule.health.dto.FoodEntryNutritionDetails;
import gr.rtlan.schedule.health.dto.UpsertFoodEntryRequest;
import gr.rtlan.schedule.health.mapper.FoodEntryMapper;
import gr.rtlan.schedule.health.repo.FoodEntryRepository;
import lombok.RequiredArgsConstructor;

@Service
@RequiredArgsConstructor
public class HealthFoodEntryServiceImpl implements HealthFoodEntryService {

    private static final FoodEntryNutritionDetails EMPTY_DETAILS =
        new FoodEntryNutritionDetails(null, null, null, null, null, null, null, null, null, null, null, null);

    private final FoodEntryRepository repository;
    private final AgendaApplicationTeamRepository teamRepo;

    @Override
    @Transactional(readOnly = true)
    public List<FoodEntryDto> list(UUID teamId) {
        return repository.findAllByTeamIdOrderByTitleAsc(teamId)
            .stream()
            .map(FoodEntryMapper::toResponse)
            .toList();
    }

    @Override
    @Transactional(readOnly = true)
    public FoodEntryDto get(UUID teamId, UUID foodEntryId) {
        return repository.findByUuidAndTeamId(foodEntryId, teamId)
            .map(FoodEntryMapper::toResponse)
            .orElseThrow(() -> HealthException.of(HealthErrorCode.FOOD_ENTRY_NOT_FOUND));
    }

    @Override
    @Transactional
    public FoodEntryDto create(UUID teamId, UpsertFoodEntryRequest request) {
        teamRepo.findById(teamId)
            .orElseThrow(() -> HealthException.of(HealthErrorCode.TEAM_NOT_FOUND));
        return FoodEntryMapper.toResponse(repository.save(FoodEntryMapper.newEntity(teamId, request)));
    }

    @Override
    @Transactional
    public FoodEntryDto update(UUID teamId, UUID foodEntryId, UpsertFoodEntryRequest request) {
        var entity = repository.findAllByTeamIdAndUuidInOrderByUuid(teamId, List.of(foodEntryId)).stream()
            .findFirst()
            .orElseThrow(() -> HealthException.of(HealthErrorCode.FOOD_ENTRY_NOT_FOUND));
        FoodEntryMapper.apply(entity, request);
        return FoodEntryMapper.toResponse(repository.save(entity));
    }

    @Override
    @Transactional
    public int fillNutrition(UUID teamId, FillFoodEntryNutritionRequest request) {
        var proposals = request.updates().stream().collect(Collectors.toMap(
            FillFoodEntryNutritionRequest.Update::uuid,
            FillFoodEntryNutritionRequest.Update::details,
            HealthFoodEntryServiceImpl::fillMissing
        ));
        var entries = repository.findAllByTeamIdAndUuidInOrderByUuid(teamId, proposals.keySet());
        if (entries.size() != proposals.size()) {
            throw HealthException.of(HealthErrorCode.FOOD_ENTRY_NOT_FOUND);
        }

        int changed = 0;
        for (var entry : entries) {
            var body = entry.getBody();
            var current = Objects.requireNonNullElse(body.getDetails(), EMPTY_DETAILS);
            var filled = fillMissing(current, proposals.get(entry.getUuid()));
            if (!current.equals(filled)) {
                body.setDetails(filled);
                changed++;
            }
        }
        return changed;
    }

    private static FoodEntryNutritionDetails fillMissing(
        FoodEntryNutritionDetails current,
        FoodEntryNutritionDetails proposed
    ) {
        return new FoodEntryNutritionDetails(
            firstKnown(current.totalSugarsGrams(), proposed.totalSugarsGrams()),
            firstKnown(current.addedSugarsGrams(), proposed.addedSugarsGrams()),
            firstKnown(current.saturatedFatGrams(), proposed.saturatedFatGrams()),
            firstKnown(current.transFatGrams(), proposed.transFatGrams()),
            firstKnown(current.monounsaturatedFatGrams(), proposed.monounsaturatedFatGrams()),
            firstKnown(current.polyunsaturatedFatGrams(), proposed.polyunsaturatedFatGrams()),
            firstKnown(current.sodiumMilligrams(), proposed.sodiumMilligrams()),
            firstKnown(current.potassiumMilligrams(), proposed.potassiumMilligrams()),
            firstKnown(current.calciumMilligrams(), proposed.calciumMilligrams()),
            firstKnown(current.magnesiumMilligrams(), proposed.magnesiumMilligrams()),
            firstKnown(current.ironMilligrams(), proposed.ironMilligrams()),
            firstKnown(current.vitaminDMicrograms(), proposed.vitaminDMicrograms())
        );
    }

    private static BigDecimal firstKnown(BigDecimal current, BigDecimal proposed) {
        return current != null ? current : proposed;
    }

    @Override
    @Transactional
    public void delete(UUID teamId, UUID foodEntryId) {
        var entity = repository.findByUuidAndTeamId(foodEntryId, teamId)
            .orElseThrow(() -> HealthException.of(HealthErrorCode.FOOD_ENTRY_NOT_FOUND));
        repository.delete(entity);
    }
}
