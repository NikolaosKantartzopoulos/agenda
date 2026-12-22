#!/bin/sh
set -eu

SPRING_DATASOURCE_PASSWORD=${SPRING_DATASOURCE_PASSWORD:-$(cat /credentials/database)}
SECURITY_JWT_SECRET_KEY=${SECURITY_JWT_SECRET_KEY:-$(cat /credentials/jwt)}
export SPRING_DATASOURCE_PASSWORD SECURITY_JWT_SECRET_KEY
exec java -jar /app/app.jar
