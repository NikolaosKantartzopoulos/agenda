package gr.rtlan.schedule.common.openapi;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import io.swagger.v3.oas.annotations.responses.ApiResponse;

/**
 * Standard 401/403 responses. Compose with method-specific meta-annotations
 * from {@code gr.rtlan.schedule.common.openapi}; do not use {@code @ApiResponses} on RestApi methods.
 */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@ApiResponse(
    responseCode = "401",
    description = "Returned in case of missing or invalid token for service authorization."
)
@ApiResponse(
    responseCode = "403",
    description = "Returned in case of insufficient permissions during service authorization."
)
public @interface StandardSecuredResponses {
}
