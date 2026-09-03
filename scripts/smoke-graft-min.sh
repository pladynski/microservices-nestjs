#!/usr/bin/env bash
# From a SEPARATE Node process, call ProductFacade over WS.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOG="${1:-/workspace/conversions/microservices-nestjs-test.log}"
LOGDIR="${LOGDIR:-/tmp/gg-logs-microservices-nestjs}"
export USER_GRAFT_HOST="${USER_GRAFT_HOST:-ws://127.0.0.1:25080/ws}"
export PATH="${HOME}/.local/bin:/home/box/.local/bin:${PATH}"
SMOKE_DIR="${SMOKE_DIR:-/tmp/smoke-microservices-nestjs}"
mkdir -p "$SMOKE_DIR"
test -d "$SMOKE_DIR/node_modules/hypertube-nodejs-sdk"
cp -f "$ROOT/scripts/SmokeRemote.js" "$SMOKE_DIR/SmokeRemote.js"
echo "==== graftcode-min smoke ====" | tee "$LOG"
(cd "$SMOKE_DIR" && node SmokeRemote.js) 2>&1 | tee -a "$LOG"
tail -30 "$LOGDIR/user.gg.log" | tee -a "$LOG" || true
