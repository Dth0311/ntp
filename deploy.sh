#!/usr/bin/env bash
# Chạy trên server: ./deploy.sh
set -euo pipefail
cd "$(dirname "$0")"

git pull --ff-only
npm ci
npm run build

sudo mkdir -p /var/www/bescool
sudo rsync -a --delete dist/ /var/www/bescool/

sudo cp nginx.conf /etc/nginx/sites-available/bescool
sudo ln -sf /etc/nginx/sites-available/bescool /etc/nginx/sites-enabled/bescool
sudo nginx -t
sudo systemctl reload nginx

echo "Deploy xong tren port 3000: $(date)"
