package gr.rtlan.schedule.info.service;

import java.util.List;

import gr.rtlan.schedule.info.dto.FruitsAndVegetablesSeasonDto;
import gr.rtlan.schedule.info.dto.InfoSeasonsCapabilitiesDto;

public interface FruitsAndVegetablesSeasonsService {
    List<FruitsAndVegetablesSeasonDto> getAllEntries();
    FruitsAndVegetablesSeasonDto getByName(String name);
    List<FruitsAndVegetablesSeasonDto> getInSeasonWindow(int windowDays);
    FruitsAndVegetablesSeasonDto create(FruitsAndVegetablesSeasonDto body);
    FruitsAndVegetablesSeasonDto update(String name, FruitsAndVegetablesSeasonDto body);
    void delete(String name);
    InfoSeasonsCapabilitiesDto capabilities(String username);
}
