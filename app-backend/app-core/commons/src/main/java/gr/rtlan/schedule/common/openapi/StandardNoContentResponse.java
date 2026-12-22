package gr.rtlan.schedule.common.openapi;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

import io.swagger.v3.oas.annotations.responses.ApiResponse;

/** Standard 204 success response. {@code value()} overrides the OpenAPI description per endpoint. */
@Target({ElementType.METHOD, ElementType.TYPE})
@Retention(RetentionPolicy.RUNTIME)
@ApiResponse(responseCode = "204", description = "Success with no response body")
public @interface StandardNoContentResponse {

    String value() default "Success with no response body";
}
