#!/bin/sh
set -eu
umask 077

if [ "$#" -ne 1 ]; then
    printf 'Usage: %s <private-credentials-directory>\n' "$0" >&2
    exit 2
fi

credentials=$1
for file in database-password jwt-signing-key; do
    if [ ! -f "$credentials/$file" ] || [ ! -s "$credentials/$file" ]; then
        printf 'Missing or empty credential file: %s\n' "$file" >&2
        exit 2
    fi
done

set -- "--from-file=spring.datasource.password=$credentials/database-password" \
    "--from-file=security.jwt.secret-key=$credentials/jwt-signing-key"
if [ -s "$credentials/metrics-password" ]; then
    set -- "$@" "--from-file=actuator.metrics.password=$credentials/metrics-password"
fi

repo_root=$(CDPATH= cd -- "$(dirname -- "$0")/../../.." && pwd)
output_root=$repo_root/.deploy-local/demo
mkdir -p "$output_root"
output=$(mktemp -d "$output_root/secrets.XXXXXX")
trap 'rm -f -- "$output/backend.yaml" "$output/registry.yaml"; rmdir -- "$output"' EXIT

kubectl --namespace=demo create secret generic portfolio-be-secret \
    "$@" --dry-run=client -o yaml > "$output/backend.yaml"

if [ -s "$credentials/docker-config.json" ]; then
    kubectl --namespace=demo create secret generic portfolio-registry \
        --type=kubernetes.io/dockerconfigjson \
        "--from-file=.dockerconfigjson=$credentials/docker-config.json" \
        --dry-run=client -o yaml > "$output/registry.yaml"
fi

trap - EXIT
printf '%s\n' "$output"
