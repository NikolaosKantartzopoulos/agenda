package gr.rtlan.schedule.info.mapper;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.info.dto.FruitsAndVegetablesSeasonDto;
import gr.rtlan.schedule.info.domain.FruitsAndVegetablesSeason;

@Component
public class SeasonMapper {

    public FruitsAndVegetablesSeasonDto toDto(FruitsAndVegetablesSeason entity) {
        FruitsAndVegetablesSeasonDto dto = new FruitsAndVegetablesSeasonDto();
        dto.setName(entity.getName());
        dto.setNameGr(entity.getNameGr());
        dto.setEmoji(entity.getEmoji());
        dto.setSeasonStartDate(entity.getSeasonStartDate());
        dto.setSeasonEndDate(entity.getSeasonEndDate());
        dto.setType(entity.getType());
        dto.setCreatedAt(entity.getCreatedAt());
        dto.setUpdatedAt(entity.getUpdatedAt());
        return dto;
    }

    public FruitsAndVegetablesSeason toEntity(FruitsAndVegetablesSeasonDto dto) {
        FruitsAndVegetablesSeason entity = new FruitsAndVegetablesSeason();
        entity.setName(dto.getName());
        entity.setNameGr(dto.getNameGr());
        entity.setEmoji(dto.getEmoji());
        entity.setSeasonStartDate(dto.getSeasonStartDate());
        entity.setSeasonEndDate(dto.getSeasonEndDate());
        entity.setType(dto.getType());
        return entity;
    }
}
