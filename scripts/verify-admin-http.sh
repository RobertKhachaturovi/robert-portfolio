#!/usr/bin/env bash
set -euo pipefail

BASE="${BASE_URL:-http://localhost:3000}"
COOKIE_JAR="$(mktemp)"
trap 'rm -f "$COOKIE_JAR"' EXIT

echo "== HTTP checks against $BASE =="

ADMIN_HTML="$(curl -s "$BASE/admin")"
if echo "$ADMIN_HTML" | grep -q "Hello Admin"; then
  echo "FAIL: /admin shows dashboard without auth"
  exit 1
fi
if ! echo "$ADMIN_HTML" | grep -q "Admin sign in"; then
  echo "FAIL: /admin missing login UI for guests"
  exit 1
fi
echo "OK: unauthenticated /admin shows login only"

HOME_CODE="$(curl -s -o /dev/null -w "%{http_code}" "$BASE/")"
if [ "$HOME_CODE" != "200" ]; then
  echo "FAIL: public home returned $HOME_CODE"
  exit 1
fi
echo "OK: public home 200"

API_CODE="$(curl -s -o /dev/null -w "%{http_code}" "$BASE/api/tech-stack")"
if [ "$API_CODE" != "200" ]; then
  echo "FAIL: public GET /api/tech-stack returned $API_CODE"
  exit 1
fi
echo "OK: public GET /api/tech-stack 200"

MUT_CODE="$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/tech-stack" \
  -H "Content-Type: application/json" \
  -H "Origin: $BASE" \
  -d '{"name":"x","categorySlug":"tool"}')"
if [ "$MUT_CODE" != "401" ]; then
  echo "FAIL: unauthenticated mutation returned $MUT_CODE (expected 401)"
  exit 1
fi
echo "OK: unauthenticated mutation 401"

BAD_ORIGIN="$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/tech-stack" \
  -H "Content-Type: application/json" \
  -H "Origin: http://evil.example" \
  -d '{"name":"x","categorySlug":"tool"}')"
if [ "$BAD_ORIGIN" != "403" ]; then
  echo "FAIL: bad Origin returned $BAD_ORIGIN (expected 403)"
  exit 1
fi
echo "OK: bad Origin 403"

LOGIN_BAD="$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -H "Origin: $BASE" \
  -d '{"email":"admin@test.local","password":"wrong-password-here"}')"
if [ "$LOGIN_BAD" != "401" ]; then
  echo "FAIL: invalid login returned $LOGIN_BAD (expected 401)"
  exit 1
fi
echo "OK: invalid credentials 401"

MALFORMED="$(curl -s -o /dev/null -w "%{http_code}" -X POST "$BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -H "Origin: $BASE" \
  -d '{"email":"not-email","password":"short"}')"
if [ "$MALFORMED" != "400" ]; then
  echo "FAIL: malformed login returned $MALFORMED (expected 400)"
  exit 1
fi
echo "OK: malformed login 400"

if [ -z "${ADMIN_EMAIL:-}" ] || [ -z "${ADMIN_PASSWORD:-}" ]; then
  echo "SKIP: ADMIN_EMAIL/ADMIN_PASSWORD not set — skipping login/logout flow"
  exit 0
fi

LOGIN_OK="$(curl -s -c "$COOKIE_JAR" -o /dev/null -w "%{http_code}" -X POST "$BASE/api/auth/login" \
  -H "Content-Type: application/json" \
  -H "Origin: $BASE" \
  -d "{\"email\":\"$ADMIN_EMAIL\",\"password\":\"$ADMIN_PASSWORD\"}")"
if [ "$LOGIN_OK" != "200" ]; then
  echo "FAIL: valid login returned $LOGIN_OK (expected 200)"
  exit 1
fi
echo "OK: valid login 200"

SESSION_OK="$(curl -s -b "$COOKIE_JAR" -o /dev/null -w "%{http_code}" "$BASE/api/auth/session")"
if [ "$SESSION_OK" != "200" ]; then
  echo "FAIL: session after login returned $SESSION_OK"
  exit 1
fi
echo "OK: session 200 after login"

SESSION_BODY="$(curl -s -b "$COOKIE_JAR" "$BASE/api/auth/session")"
if ! echo "$SESSION_BODY" | grep -qE "\"email\"[[:space:]]*:[[:space:]]*\"$ADMIN_EMAIL\""; then
  echo "FAIL: session JSON missing logged-in admin email"
  exit 1
fi
echo "OK: session includes admin identity"

SETTINGS_CODE="$(curl -s -b "$COOKIE_JAR" -o /dev/null -w "%{http_code}" "$BASE/api/portfolio-settings")"
if [ "$SETTINGS_CODE" != "200" ]; then
  echo "FAIL: authenticated GET /api/portfolio-settings returned $SETTINGS_CODE (expected 200)"
  exit 1
fi
echo "OK: authenticated admin API access (portfolio-settings)"

LOGOUT_OK="$(curl -s -b "$COOKIE_JAR" -c "$COOKIE_JAR" -o /dev/null -w "%{http_code}" -X POST "$BASE/api/auth/logout" \
  -H "Origin: $BASE")"
if [ "$LOGOUT_OK" != "200" ]; then
  echo "FAIL: logout returned $LOGOUT_OK"
  exit 1
fi
echo "OK: logout 200"

SESSION_AFTER="$(curl -s -b "$COOKIE_JAR" -o /dev/null -w "%{http_code}" "$BASE/api/auth/session")"
if [ "$SESSION_AFTER" != "401" ]; then
  echo "FAIL: session after logout returned $SESSION_AFTER (expected 401)"
  exit 1
fi
echo "OK: session 401 after logout"

echo "All HTTP checks passed."
