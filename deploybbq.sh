#!/usr/bin/env bash
# deploybbq.sh — pull, build, and reload the GGGBBQ app.
# Idempotent: safe to run repeatedly. Bails out on first error.

set -euo pipefail

APP=gggbbq
PROJECT_DIR=/var/www/gggbbq
BRANCH=main
PORT=3001
PUBLIC_URL=https://bbq.amindehghani.me

GREEN='\033[1;32m'
YELLOW='\033[1;33m'
RED='\033[1;31m'
DIM='\033[2m'
RESET='\033[0m'

step() { echo -e "${GREEN}==>${RESET} $*"; }
warn() { echo -e "${YELLOW}!! ${RESET} $*"; }
fail() { echo -e "${RED}FAIL:${RESET} $*" >&2; exit 1; }

[[ -d "$PROJECT_DIR" ]] || fail "$PROJECT_DIR doesn't exist"
cd "$PROJECT_DIR"

step "Fetching origin/$BRANCH"
git fetch --quiet origin "$BRANCH"

LOCAL=$(git rev-parse HEAD)
REMOTE=$(git rev-parse "origin/$BRANCH")

if [[ "$LOCAL" == "$REMOTE" ]]; then
  warn "Already at ${DIM}${LOCAL:0:7}${RESET} — rebuilding anyway"
else
  step "Updating: ${LOCAL:0:7} → ${REMOTE:0:7}"
  git pull --ff-only origin "$BRANCH"
fi

# Re-install deps only when package-lock.json has changed.
LOCK_HASH=$(sha256sum package-lock.json | awk '{print $1}')
STAMP=.deploy-lock-hash
if [[ ! -d node_modules ]] || [[ ! -f "$STAMP" ]] || [[ "$(cat "$STAMP")" != "$LOCK_HASH" ]]; then
  step "package-lock changed — npm ci"
  npm ci --silent
  echo "$LOCK_HASH" > "$STAMP"
else
  step "deps unchanged — skipping npm ci"
fi

step "Building (next build)"
npm run build

step "Reloading pm2: $APP"
if pm2 describe "$APP" >/dev/null 2>&1; then
  pm2 reload "$APP" --update-env >/dev/null
else
  PORT="$PORT" pm2 start npm --name "$APP" -- start
  pm2 save >/dev/null
fi

step "Health check"
sleep 3
if curl --max-time 5 -sf "http://127.0.0.1:$PORT/" -o /dev/null; then
  echo -e "${GREEN}✓ OK${RESET} — local port $PORT responded"
  echo -e "${GREEN}Live:${RESET} $PUBLIC_URL"
else
  fail "Local port $PORT not responding — inspect: pm2 logs $APP"
fi
