package gr.rtlan.schedule.common.timing;

import java.lang.reflect.Method;
import java.time.Duration;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.springframework.context.annotation.Profile;
import org.springframework.stereotype.Component;

import lombok.extern.slf4j.Slf4j;

@Aspect
@Component
@Profile("dev")
@Slf4j
public class MeasureTimeAspect {

    @Around("@annotation(measureTime)")
    public Object measure(ProceedingJoinPoint joinPoint, MeasureTime measureTime) throws Throwable {
        String label = resolveLabel(joinPoint, measureTime);
        long startNanos = System.nanoTime();

        try {
            return joinPoint.proceed();
        } finally {
            long durationMs = Duration.ofNanos(System.nanoTime() - startNanos).toMillis();
            LOG.info("MeasureTime {} duration={}ms", label, durationMs);
        }
    }

    private static String resolveLabel(ProceedingJoinPoint joinPoint, MeasureTime measureTime) {
        if (!measureTime.value().isBlank()) {
            return measureTime.value();
        }
        if (!measureTime.logMethod()) {
            return "measureTime";
        }
        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        Method method = signature.getMethod();
        return method.getDeclaringClass().getSimpleName() + "#" + method.getName();
    }
}
