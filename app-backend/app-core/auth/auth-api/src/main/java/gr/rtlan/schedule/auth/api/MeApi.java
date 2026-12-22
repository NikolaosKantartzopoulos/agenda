package gr.rtlan.schedule.auth.api;

import gr.rtlan.schedule.auth.dto.users.MeContextDto;
import gr.rtlan.schedule.auth.dto.users.UserPublicInfoDto;

public interface MeApi {

    MeContextDto loadContext(String username);

    UserPublicInfoDto updatePublicInfo(String username, UserPublicInfoDto body);
}
