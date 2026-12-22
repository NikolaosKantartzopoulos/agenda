package gr.rtlan.schedule.info.api;

import org.springframework.stereotype.Component;
import lombok.RequiredArgsConstructor;
import gr.rtlan.schedule.info.dto.FruitsAndVegetablesSeasonDto;
import gr.rtlan.schedule.info.dto.InfoSeasonsCapabilitiesDto;
import gr.rtlan.schedule.info.service.FruitsAndVegetablesSeasonsService;
import java.util.List;

@Component
@RequiredArgsConstructor
public class InfoSeasonsApiImpl implements InfoSeasonsApi {

    private final FruitsAndVegetablesSeasonsService fruitsAndVegetablesSeasonsService;

    @Override
    public List<FruitsAndVegetablesSeasonDto> getAllEntries() {
        return fruitsAndVegetablesSeasonsService.getAllEntries();
    }

    @Override
    public FruitsAndVegetablesSeasonDto getByName(String name) {
        return fruitsAndVegetablesSeasonsService.getByName(name);
    }

    @Override
    public List<FruitsAndVegetablesSeasonDto> getInSeasonWindow(int windowDays) {
        return fruitsAndVegetablesSeasonsService.getInSeasonWindow(windowDays);
    }

    @Override
    public FruitsAndVegetablesSeasonDto create(FruitsAndVegetablesSeasonDto body) {
        return fruitsAndVegetablesSeasonsService.create(body);
    }

    @Override
    public FruitsAndVegetablesSeasonDto update(String name, FruitsAndVegetablesSeasonDto body) {
        return fruitsAndVegetablesSeasonsService.update(name, body);
    }

    @Override
    public void delete(String name) {
        fruitsAndVegetablesSeasonsService.delete(name);
    }

    @Override
    public InfoSeasonsCapabilitiesDto capabilities(String username) {
        return fruitsAndVegetablesSeasonsService.capabilities(username);
    }
}
