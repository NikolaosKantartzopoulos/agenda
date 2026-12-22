package gr.rtlan.schedule.common.error;

import java.io.Serializable;
import java.util.Locale;

import org.springframework.http.HttpStatus;

public interface ApplicationError extends Serializable {

    String name();

    String getDescription();

    HttpStatus getHttpStatus();

    /** snake_case code in API responses (e.g. {@code auth_bad_credentials}). */
    default String code() {
        return name().toLowerCase(Locale.ROOT);
    }
}
