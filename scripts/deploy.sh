#!/usr/bin/env bash
# Deploy of portal-web on the EC2 host. Run by GitHub Actions (.github/workflows/ci-cd.yml)
# after `git pull`, as the `ubuntu` user, from the repository root:
#
#   bash scripts/deploy.sh [expected_commit_sha]
#
# The build happens in place, so the site returns errors for the duration of `next build`
# (one to three minutes on this server). APP_DIR, SERVICE, PORT and HEALTH_HOST can be overridden.
set -euo pipefail

APP_DIR="${APP_DIR:-/var/www/portal-web}"
SERVICE="${SERVICE:-portal-web}"
PORT="${PORT:-3000}"
HEALTH_HOST="${HEALTH_HOST:-portalpetro.rodrigolim.com.br}"
EXPECTED_SHA="${1:-}"

cd "$APP_DIR"

if [[ "$(id -un)" == "root" ]]; then
  echo "deploy.sh must run as the service user (ubuntu), not root" >&2
  exit 1
fi

CURRENT_SHA="$(git rev-parse HEAD)"
if [[ -n "$EXPECTED_SHA" && "$CURRENT_SHA" != "$EXPECTED_SHA" ]]; then
  echo "HEAD is $CURRENT_SHA but the workflow expected $EXPECTED_SHA" >&2
  exit 1
fi
echo "Deploying $CURRENT_SHA"

echo "==> npm ci"
npm ci --no-audit --no-fund

echo "==> next build"
npm run build

# Server actions (login, cadastro) answer with Set-Cookie + redirect headers larger than nginx's
# 4k default buffer, and nginx then returns 502 to the visitor even though the action worked.
# Every site proxying to this app gets the buffers (same edit as ci-cd/portal-site.sh --fix-buffers);
# a file that breaks `nginx -t` is restored and the deploy goes on.
echo "==> nginx proxy buffers for sites on 127.0.0.1:$PORT"
ensure_nginx_buffers() {
  local changed=() file backup
  for file in /etc/nginx/sites-available/*; do
    [[ -f "$file" ]] || continue
    grep -q "proxy_pass http://127.0.0.1:$PORT;" "$file" || continue
    grep -q "proxy_buffer_size" "$file" && continue
    backup="/tmp/$(basename "$file").nginx.$(date +%s)"
    sudo -n cp "$file" "$backup"
    sudo -n sed -i "s#^\(\s*\)proxy_pass http://127.0.0.1:$PORT;#&\n\1proxy_buffer_size 128k;\n\1proxy_buffers 4 256k;\n\1proxy_busy_buffers_size 256k;#" "$file"
    if sudo -n nginx -t >/dev/null 2>&1; then
      changed+=("$(basename "$file")")
    else
      echo "WARNING: nginx -t failed after editing $file; restored from $backup" >&2
      sudo -n cp "$backup" "$file"
    fi
  done
  if ((${#changed[@]})); then
    sudo -n systemctl reload nginx
    echo "buffers added: ${changed[*]}"
  else
    echo "all sites already have the buffers"
  fi
}
ensure_nginx_buffers || echo "WARNING: could not check nginx buffers" >&2

echo "==> restart $SERVICE"
sudo -n systemctl restart "$SERVICE"

# Disk is tight on this server: drop the npm cache right after installing.
npm cache clean --force >/dev/null 2>&1 || true

echo "==> health check http://127.0.0.1:$PORT/ (Host: $HEALTH_HOST)"
for _ in $(seq 1 20); do
  if curl -fsS -m 10 -o /dev/null -H "Host: $HEALTH_HOST" "http://127.0.0.1:$PORT/"; then
    echo "Deploy OK: $CURRENT_SHA"
    exit 0
  fi
  sleep 3
done

echo "Health check failed after restart" >&2
sudo -n systemctl status "$SERVICE" --no-pager | tail -n 20 >&2 || true
sudo -n journalctl -u "$SERVICE" --no-pager -n 40 >&2 || true
exit 1
