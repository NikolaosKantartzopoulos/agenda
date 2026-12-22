#!/bin/sh
set -eu

initialize_value() {
    if [ ! -s "$1" ]; then
        umask 077
        random_bytes=$(head -c "$2" /dev/urandom | base64 | tr -d '\n')
        test -n "$random_bytes"
        printf '%s' "$random_bytes" > "$1.tmp"
        # Consumers run as different container users and mount their volumes read-only.
        chmod 0444 "$1.tmp"
        mv "$1.tmp" "$1"
    fi
}

initialize_value /credentials/database 48
initialize_value /credentials/jwt 48
if [ "${INITIALIZE_DEMO_LOGIN:-}" = true ]; then
    initialize_value /demo-login/password 12
fi
