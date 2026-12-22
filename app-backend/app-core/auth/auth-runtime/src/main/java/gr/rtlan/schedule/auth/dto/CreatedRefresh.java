package gr.rtlan.schedule.auth.dto;

/** Raw refresh token string to set as HttpOnly cookie. */
public record CreatedRefresh(String rawToken) {}
