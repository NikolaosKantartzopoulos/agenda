package gr.rtlan.schedule.auth.config;

import java.util.List;

import org.springframework.context.annotation.Configuration;
import org.springframework.web.method.support.HandlerMethodArgumentResolver;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

import gr.rtlan.schedule.auth.web.ActiveTeamIdArgumentResolver;
import gr.rtlan.schedule.auth.web.CurrentUsernameArgumentResolver;
import lombok.RequiredArgsConstructor;

@Configuration
@RequiredArgsConstructor
public class ActiveTeamWebConfig implements WebMvcConfigurer {

    private final ActiveTeamIdArgumentResolver activeTeamIdArgumentResolver;
    private final CurrentUsernameArgumentResolver currentUsernameArgumentResolver;

    @Override
    public void addArgumentResolvers(List<HandlerMethodArgumentResolver> resolvers) {
        resolvers.add(activeTeamIdArgumentResolver);
        resolvers.add(currentUsernameArgumentResolver);
    }
}
