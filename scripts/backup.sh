#!/bin/sh
# Sao lưu database và ảnh vào backups/<ngày giờ>, giữ 7 bản gần nhất. Chạy tại thư mục dự án: sh scripts/backup.sh
set -eu
umask 077
name=$(date +%Y%m%d-%H%M%S)
partial="backups/.partial-$name"
mkdir -p "$partial"
trap 'rm -rf "$partial"' EXIT
docker compose exec -T postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc --no-owner --no-privileges' > "$partial/database.dump"
docker compose exec -T api sh -c 'tar -C /app/public/uploads -cf - .' > "$partial/uploads.tar"
(cd "$partial" && sha256sum database.dump uploads.tar > SHA256SUMS)
mv "$partial" "backups/$name"
ls -1d backups/20*/ | sort -r | tail -n +8 | xargs -r rm -rf
echo "Đã sao lưu vào backups/$name"
