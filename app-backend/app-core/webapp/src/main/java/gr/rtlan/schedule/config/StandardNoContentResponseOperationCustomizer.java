package gr.rtlan.schedule.config;

import gr.rtlan.schedule.common.openapi.StandardNoContentResponse;
import io.swagger.v3.oas.models.Operation;
import io.swagger.v3.oas.models.responses.ApiResponse;
import io.swagger.v3.oas.models.responses.ApiResponses;
import org.springdoc.core.customizers.OperationCustomizer;
import org.springframework.stereotype.Component;
import org.springframework.web.method.HandlerMethod;

/** Applies {@link StandardNoContentResponse#value()} to the generated 204 response. */
@Component
public class StandardNoContentResponseOperationCustomizer implements OperationCustomizer {

    private static final String NO_CONTENT = "204";

    @Override
    public Operation customize(Operation operation, HandlerMethod handlerMethod) {
        if (operation == null || handlerMethod == null) {
            return operation;
        }

        StandardNoContentResponse annotation = handlerMethod.getMethodAnnotation(StandardNoContentResponse.class);
        if (annotation == null) {
            annotation = handlerMethod.getBeanType().getAnnotation(StandardNoContentResponse.class);
        }
        if (annotation == null) {
            return operation;
        }

        ApiResponses responses = operation.getResponses();
        if (responses == null) {
            responses = new ApiResponses();
            operation.setResponses(responses);
        }

        ApiResponse noContent = responses.get(NO_CONTENT);
        if (noContent == null) {
            noContent = new ApiResponse();
            responses.addApiResponse(NO_CONTENT, noContent);
        }

        noContent.setDescription(annotation.value());
        return operation;
    }
}
