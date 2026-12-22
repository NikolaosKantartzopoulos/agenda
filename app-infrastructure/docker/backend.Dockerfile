FROM eclipse-temurin:21-jdk AS build
WORKDIR /workspace
COPY . .
RUN ./gradlew :app-backend:app-core:webapp:bootJar -x test --no-daemon \
    && cp app-backend/app-core/webapp/build/libs/*.jar /app.jar

FROM eclipse-temurin:21-jre
WORKDIR /app
COPY --from=build /app.jar ./
COPY app-infrastructure/docker/backend-entrypoint.sh ./
USER 10001:10001
EXPOSE 31311
ENTRYPOINT ["/bin/sh", "/app/backend-entrypoint.sh"]
