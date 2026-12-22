package gr.rtlan.schedule.finances.cache;

import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Caching;

import java.lang.annotation.ElementType;
import java.lang.annotation.Retention;
import java.lang.annotation.RetentionPolicy;
import java.lang.annotation.Target;

@Target(ElementType.METHOD)
@Retention(RetentionPolicy.RUNTIME)
@Caching(evict = {
    @CacheEvict(value = "monthlyReports", allEntries = true, cacheManager = "fiveDayCacheManager"),
    @CacheEvict(value = {"transactionPaths", "topPicks"}, allEntries = true),
})
public @interface EvictFinancialTransactionCaches {
}
