package gr.rtlan.schedule.info.api;

import java.util.List;
import gr.rtlan.schedule.info.dto.FruitsAndVegetablesSeasonDto;
import gr.rtlan.schedule.info.dto.InfoSeasonsCapabilitiesDto;

public interface InfoSeasonsApi {

    List<FruitsAndVegetablesSeasonDto> getAllEntries();

    FruitsAndVegetablesSeasonDto getByName(String name);

    List<FruitsAndVegetablesSeasonDto> getInSeasonWindow(int windowDays);

    FruitsAndVegetablesSeasonDto create(FruitsAndVegetablesSeasonDto body);

    FruitsAndVegetablesSeasonDto update(String name, FruitsAndVegetablesSeasonDto body);

    void delete(String name);

    InfoSeasonsCapabilitiesDto capabilities(String username);
}
