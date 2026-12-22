#!/bin/sh
set -eu
umask 077

if [ "$#" -ne 2 ] || [ ! -f "$1" ] || [ ! -s "$1" ] || [ ! -f "$2" ] || [ ! -s "$2" ]; then
    printf 'Usage: %s <demo-username-file> <demo-password-file>\n' "$0" >&2
    exit 2
fi

repo_root=$(CDPATH= cd -- "$(dirname -- "$0")/../../.." && pwd)
output_root=$repo_root/.deploy-local/demo
mkdir -p "$output_root"
output=$(mktemp "$output_root/demo-login.XXXXXX")
trap 'rm -f -- "$output"' EXIT

kubectl --namespace=demo create secret generic portfolio-demo-login \
    "--from-file=username=$1" "--from-file=password=$2" \
    --dry-run=client -o yaml > "$output"

trap - EXIT
printf '%s\n' "$output"
