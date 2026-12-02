#!/usr/bin/env bash
set -euo pipefail

base=/srv/trairandongtam
cd "$base/source"
exec 9>/run/lock/trairandongtam-deploy.lock
flock -n 9 || exit 0

git fetch -q origin main
remote_sha=$(git rev-parse origin/main)
deployed_sha=$(cat "$base/.deployed-sha" 2>/dev/null || true)
if [[ "$remote_sha" == "$deployed_sha" && -L "$base/current" ]]; then
  exit 0
fi

git merge --no-edit origin/main
npm ci --no-audit --no-fund
SITE_ORIGIN=https://trairandongtam.vn SITE_INDEXABLE=1 npm run build
test -f out/index.html
grep -q 'Allow: /' out/robots.txt

release="$base/releases/$(date -u +%Y%m%d%H%M%S)-${remote_sha:0:8}"
mkdir -p "$release"
cp -a out/. "$release/"
ln -s "$release" "$base/current.next"
mv -Tf "$base/current.next" "$base/current"
systemctl restart trairandongtam-cms.service
printf '%s\n' "$remote_sha" > "$base/.deployed-sha"

find "$base/releases" -mindepth 1 -maxdepth 1 -type d -printf '%f\n' | sort -r | tail -n +4 | while read -r old; do
  rm -rf -- "$base/releases/$old"
done
