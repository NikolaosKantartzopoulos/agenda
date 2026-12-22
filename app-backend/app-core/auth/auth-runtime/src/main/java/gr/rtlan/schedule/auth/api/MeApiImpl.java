package gr.rtlan.schedule.auth.api;

import org.springframework.stereotype.Component;

import gr.rtlan.schedule.auth.dto.users.MeContextDto;
import gr.rtlan.schedule.auth.dto.users.UserPublicInfoDto;
import gr.rtlan.schedule.auth.service.MeService;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class MeApiImpl implements MeApi {

    private final MeService meService;

    @Override
    public MeContextDto loadContext(String username) {
        return meService.loadContext(username);
    }

    @Override
    public UserPublicInfoDto updatePublicInfo(String username, UserPublicInfoDto body) {
        return meService.updatePublicInfo(username, body);
    }
}
