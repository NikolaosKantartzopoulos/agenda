package gr.rtlan.schedule.auth.dto;

public record JwtTokenPair(String accessToken, String refreshToken) {
}
