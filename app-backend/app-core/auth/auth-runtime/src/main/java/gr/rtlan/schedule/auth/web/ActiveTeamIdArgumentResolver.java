package gr.rtlan.schedule.auth.web;

import java.util.UUID;

import org.springframework.core.MethodParameter;
import org.springframework.stereotype.Component;
import org.springframework.web.bind.support.WebDataBinderFactory;
import org.springframework.web.context.request.NativeWebRequest;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.method.support.ModelAndViewContainer;

import gr.rtlan.schedule.auth.security.ActiveTeamContext;
import lombok.RequiredArgsConstructor;

@Component
@RequiredArgsConstructor
public class ActiveTeamIdArgumentResolver implements HandlerMethodArgumentResolver {

    private final ActiveTeamContext activeTeamContext;

    @Override
    public boolean supportsParameter(MethodParameter parameter) {
        return parameter.hasParameterAnnotation(ActiveTeamId.class)
            && UUID.class.isAssignableFrom(parameter.getParameterType());
    }

    @Override
    public Object resolveArgument(
        MethodParameter parameter,
        ModelAndViewContainer mavContainer,
        NativeWebRequest webRequest,
        WebDataBinderFactory binderFactory
    ) {
        return activeTeamContext.requireActiveTeamIdForCurrentUser();
    }
}
