#!/usr/bin/env bash
set -euo pipefail

base=/srv/trairandongtam
source_dir="$base/source"
test -f "$source_dir/out/index.html"
mkdir -p "$base/releases"
release="$base/releases/$(date -u +%Y%m%d%H%M%S)-$(git -C "$source_dir" rev-parse --short HEAD)"
mkdir -p "$release"
cp -a "$source_dir/out/." "$release/"
ln -s "$release" "$base/current.next"
mv -Tf "$base/current.next" "$base/current"
git -C "$source_dir" config user.name 'Dong Tam deployment'
git -C "$source_dir" config user.email 'deploy@trairandongtam.vn'
git -C "$source_dir" rev-parse origin/main > "$base/.deployed-sha"

install -m 755 /tmp/trairandongtam-deploy/sync-vps.sh /usr/local/sbin/trairandongtam-sync
install -m 644 /tmp/trairandongtam-deploy/trairandongtam-cms.service /etc/systemd/system/
install -m 644 /tmp/trairandongtam-deploy/trairandongtam-sync.service /etc/systemd/system/
install -m 644 /tmp/trairandongtam-deploy/trairandongtam-sync.timer /etc/systemd/system/
nginx_config=/tmp/trairandongtam-deploy/nginx.conf
if [[ -f /etc/letsencrypt/live/trairandongtam.vn/fullchain.pem && -f /tmp/trairandongtam-deploy/nginx-https.conf ]]; then
    nginx_config=/tmp/trairandongtam-deploy/nginx-https.conf
fi
install -m 644 "$nginx_config" /etc/nginx/sites-available/trairandongtam
rm -f /etc/nginx/sites-enabled/default
ln -sfn /etc/nginx/sites-available/trairandongtam /etc/nginx/sites-enabled/trairandongtam
nginx -t
systemctl daemon-reload
systemctl enable --now trairandongtam-cms.service trairandongtam-sync.timer
systemctl reload nginx
