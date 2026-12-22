package gr.rtlan.schedule.auth.exceptions;

import gr.rtlan.schedule.common.exceptions.ApiExceptionLogging;
import gr.rtlan.schedule.common.exceptions.ApplicationException;
import gr.rtlan.schedule.common.exceptions.ApplicationExceptionResponses;
import gr.rtlan.schedule.common.exceptions.ProblemDetailMapper;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.json.ProblemDetailJacksonMixin;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.core.AuthenticationException;
import tools.jackson.databind.json.JsonMapper;

import java.io.IOException;

public final class JsonAuthHandlers {

    private static final JsonMapper JSON = JsonMapper.builder()
        .addMixIn(ProblemDetail.class, ProblemDetailJacksonMixin.class)
        .build();

    private JsonAuthHandlers() {
    }

    private static void writeProblem(HttpServletResponse res, ProblemDetail problem) throws IOException {
        res.setStatus(problem.getStatus());
        res.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
        JSON.writeValue(res.getOutputStream(), problem);
    }

    public static void writeFailure(
        HttpServletRequest req, HttpServletResponse res, HttpStatus status, String code, String detail, Throwable cause
    ) throws IOException {
        ProblemDetail body = ProblemDetailMapper.build(status, code, detail, status.getReasonPhrase(), req.getRequestURI());
        ApiExceptionLogging.handled("JsonAuthHandlers", req.getRequestURI(), status, code, ProblemDetailMapper.traceId(body), cause);
        writeProblem(res, body);
    }

    public static void applicationFailure(HttpServletRequest req, HttpServletResponse res, ApplicationException ex) throws IOException {
        writeProblem(res, ApplicationExceptionResponses.from(ex, req, "JsonAuthHandlers").getBody());
    }

    public static void unauthorized(HttpServletRequest req, HttpServletResponse res, AuthenticationException ex) throws IOException {
        writeFailure(req, res, HttpStatus.UNAUTHORIZED, "auth_required", "Authentication required", ex);
    }

    public static void forbidden(HttpServletRequest req, HttpServletResponse res, AccessDeniedException ex) throws IOException {
        writeFailure(req, res, HttpStatus.FORBIDDEN, "access_denied", "Access is denied", ex);
    }
}
