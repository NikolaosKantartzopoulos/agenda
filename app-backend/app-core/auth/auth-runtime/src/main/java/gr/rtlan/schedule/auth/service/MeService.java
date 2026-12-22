package gr.rtlan.schedule.auth.service;

import gr.rtlan.schedule.auth.dto.users.MeContextDto;
import gr.rtlan.schedule.auth.dto.users.UserPublicInfoDto;

public interface MeService {
    MeContextDto loadContext(String username);
    UserPublicInfoDto updatePublicInfo(String username, UserPublicInfoDto body);
}
