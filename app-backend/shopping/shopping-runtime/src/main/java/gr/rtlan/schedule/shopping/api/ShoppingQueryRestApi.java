package gr.rtlan.schedule.shopping.api;

import gr.rtlan.schedule.auth.web.ActiveTeamId;
import gr.rtlan.schedule.shopping.dto.CategoryWithTreeDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;
import java.util.UUID;

@RestController
@RequestMapping("/api/v1/shopping")
@RequiredArgsConstructor
@Tag(name = "Shopping · Query")
public class ShoppingQueryRestApi {

    private final ShoppingApi shoppingApi;

    @GetMapping("/tree")
    @Operation(summary = "Get shopping tree for the active team")
    public List<CategoryWithTreeDto> getTeamTree(@ActiveTeamId UUID teamId) {
        return shoppingApi.fetchAllForTeam(teamId);
    }
}
