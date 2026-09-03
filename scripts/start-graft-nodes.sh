#!/usr/bin/env bash
# Host user ProductFacade (EventPattern handlers) as a Graftcode nodejs node on 25080 / 25081.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
LOGDIR="${LOGDIR:-/tmp/gg-logs-microservices-nestjs}"
mkdir -p "$LOGDIR"
export PATH="${HOME}/.local/bin:/home/box/.local/bin:${PATH}"
echo ROOT="$ROOT"

kill_port() {
  local port="$1"
  local pids
  pids="$(ss -tlnp 2>/dev/null | awk -v p=":$port" '$4 ~ p {print}' | grep -oE 'pid=[0-9]+' | cut -d= -f2 | sort -u || true)"
  if [ -n "$pids" ]; then
    echo "killing leftover on port $port: $pids"
    kill -9 $pids 2>/dev/null || true
  fi
}

# only free this conversion's ports; do not pkill other gg nodes
kill_port 25080
kill_port 25081
sleep 1

: > "$LOGDIR/user.gg.log"

RT=nodejs
nohup gg --runtime "$RT" \
  --modules "$ROOT/user/graft/package.json" \
  --types ProductFacade \
  --port 25080 --httpPort 25081 \
  --GV=1 --GMA=0 --GSMU=0 \
  > "$LOGDIR/user.gg.log" 2>&1 &
echo "user gg pid=$!"

wait_ws() {
  local log="$1"; local label="$2"; local i
  for i in $(seq 1 90); do
    if grep -a -q "Websocket server is available" "$log" 2>/dev/null; then
      echo "$label ready"
      grep -a "Websocket server is available\|Type enabled\|GUID:" "$log" | tail -8
      return 0
    fi
    if grep -a -q "Error initializing" "$log" 2>/dev/null; then
      echo "$label failed to initialize" >&2
      tail -50 "$log" >&2
      return 1
    fi
    sleep 1
  done
  echo "$label did not become ready" >&2
  tail -50 "$log" >&2
  return 1
}

wait_ws "$LOGDIR/user.gg.log" user
echo "user graft node up (user=:25080 http=:25081)"
