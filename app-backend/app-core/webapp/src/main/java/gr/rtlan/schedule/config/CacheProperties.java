package gr.rtlan.schedule.config;

import lombok.Getter;
import lombok.Setter;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.stereotype.Component;

@Component
@ConfigurationProperties(prefix = "gr.rtlan.schedule.cache")
@Getter
@Setter
public class CacheProperties {

    private boolean enabled = true;
    private int expireAfterWriteMinutes = 10;
    private int maximumSize = 100;
}
