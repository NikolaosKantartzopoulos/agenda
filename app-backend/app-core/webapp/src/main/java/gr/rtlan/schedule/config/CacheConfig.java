package gr.rtlan.schedule.config;


import java.util.concurrent.TimeUnit;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.CacheManager;
import org.springframework.cache.caffeine.CaffeineCacheManager;
import org.springframework.cache.support.NoOpCacheManager;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.context.annotation.Primary;

import com.github.benmanes.caffeine.cache.Caffeine;

@Configuration
@RequiredArgsConstructor
@Slf4j
public class CacheConfig {

    private final CacheProperties cacheProperties;

    @Bean
    @Primary
    public CacheManager cacheManager() {
        if (!cacheProperties.isEnabled()) {
            LOG.warn("Caching is disabled via application properties.");
            return new NoOpCacheManager();
        }

        LOG.info("Initializing Caffeine Cache with TTL = {} min, Max Size = {}",
            cacheProperties.getExpireAfterWriteMinutes(), cacheProperties.getMaximumSize());

        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        cacheManager.setCaffeine(Caffeine.newBuilder()
            .expireAfterWrite(cacheProperties.getExpireAfterWriteMinutes(), TimeUnit.MINUTES)
            .maximumSize(cacheProperties.getMaximumSize()));
        return cacheManager;
    }

    @Bean
    public CaffeineCacheManager fiveDayCacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        cacheManager.setCaffeine(Caffeine.newBuilder()
            .expireAfterWrite(5, TimeUnit.DAYS) // Keep reports for 5 days
            .maximumSize(100)); // Limit to 100 reports in memory to save RAM
        return cacheManager;
    }

    @Bean
    public CaffeineCacheManager fiveMinuteCacheManager() {
        CaffeineCacheManager cacheManager = new CaffeineCacheManager();
        cacheManager.setCaffeine(Caffeine.newBuilder()
            .expireAfterWrite(5, TimeUnit.MINUTES) // Short TTL for volatile data like "today"
            .maximumSize(500)); // Limit size to prevent memory leaks
        return cacheManager;
    }
}
