// Nạp bộ dữ liệu bàn giao vào bản cài Docker: node scripts/restore-data.mjs <thư mục có database.dump và uploads.tar> [--replace]
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const replace = args.includes('--replace');
const folder = resolve(args.find((arg) => !arg.startsWith('--')) || '.');
const dump = resolve(folder, 'database.dump');
const uploads = resolve(folder, 'uploads.tar');

function stop(message) {
  console.error(message);
  process.exit(1);
}

function compose(parameters, { capture = false } = {}) {
  const result = spawnSync('docker', ['compose', ...parameters], { stdio: ['ignore', capture ? 'pipe' : 'inherit', 'inherit'], encoding: 'utf8' });
  if (result.status !== 0) stop(`Lệnh docker compose ${parameters[0]} chưa chạy được. Kiểm tra Docker rồi thử lại.`);
  return (result.stdout || '').trim();
}

const inDatabase = (script, options) => compose(['exec', '-T', 'postgres', 'sh', '-c', script], options);

async function sha256(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

if (!existsSync('.env')) stop('Chưa có tệp .env. Chạy node scripts/setup-local.mjs trước.');
for (const file of [dump, uploads]) if (!existsSync(file)) stop(`Không tìm thấy ${file}.`);

const sums = resolve(folder, 'SHA256SUMS');
if (existsSync(sums)) {
  for (const line of readFileSync(sums, 'utf8').split(/\r?\n/).filter(Boolean)) {
    const [expected, name] = line.trim().split(/\s+\*?/);
    if (await sha256(resolve(folder, name)) !== expected) stop(`${name} bị lỗi khi tải về. Hãy tải lại tệp này.`);
  }
  console.log('Tệp dữ liệu còn nguyên vẹn.');
}

compose(['up', '-d', '--wait', 'postgres']);
const users = inDatabase(`psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Atc "SELECT CASE WHEN to_regclass('public.users') IS NULL THEN 0 ELSE (xpath('/row/c/text()', query_to_xml('SELECT count(*) AS c FROM users', false, true, '')))[1]::text::int END"`, { capture: true });
if (Number(users) > 0 && !replace) stop(`Database đang có ${users} tài khoản. Sao lưu trước, rồi thêm --replace nếu chắc chắn muốn thay toàn bộ dữ liệu.`);

compose(['stop', 'web', 'api']);
compose(['cp', dump, 'postgres:/tmp/homelax-restore.dump']);
// Nạp vào database tạm trước. Chỉ thay database chính khi đã nạp xong không lỗi.
inDatabase(`set -e
dropdb -U "$POSTGRES_USER" --if-exists homelax_restore
createdb -U "$POSTGRES_USER" homelax_restore
pg_restore -U "$POSTGRES_USER" -d homelax_restore --no-owner --no-privileges --exit-on-error /tmp/homelax-restore.dump
dropdb -U "$POSTGRES_USER" --force "$POSTGRES_DB"
psql -q -U "$POSTGRES_USER" -d postgres -c "ALTER DATABASE homelax_restore RENAME TO \\"$POSTGRES_DB\\""
rm -f /tmp/homelax-restore.dump`);
console.log('Đã nạp database.');

compose(['build', 'api', 'web']);
compose(['run', '--rm', '--no-deps', '-T', '--user', 'root', '--entrypoint', 'sh', '-v', `${folder}:/restore:ro`, 'api', '-c',
  'tar -xf /restore/uploads.tar -C /app/public/uploads && chown -R node:node /app/public/uploads']);
console.log('Đã nạp ảnh.');

compose(['up', '-d', '--wait']);
const setting = (name) => readFileSync('.env', 'utf8').match(new RegExp(`^${name}=(.+)// Nạp bộ dữ liệu bàn giao vào bản cài Docker: node scripts/restore-data.mjs <thư mục có database.dump và uploads.tar> [--replace]
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createReadStream, existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const args = process.argv.slice(2);
const replace = args.includes('--replace');
const folder = resolve(args.find((arg) => !arg.startsWith('--')) || '.');
const dump = resolve(folder, 'database.dump');
const uploads = resolve(folder, 'uploads.tar');

function stop(message) {
  console.error(message);
  process.exit(1);
}

function compose(parameters, { capture = false } = {}) {
  const result = spawnSync('docker', ['compose', ...parameters], { stdio: ['ignore', capture ? 'pipe' : 'inherit', 'inherit'], encoding: 'utf8' });
  if (result.status !== 0) stop(`Lệnh docker compose ${parameters[0]} chưa chạy được. Kiểm tra Docker rồi thử lại.`);
  return (result.stdout || '').trim();
}

const inDatabase = (script, options) => compose(['exec', '-T', 'postgres', 'sh', '-c', script], options);

async function sha256(file) {
  const hash = createHash('sha256');
  for await (const chunk of createReadStream(file)) hash.update(chunk);
  return hash.digest('hex');
}

if (!existsSync('.env')) stop('Chưa có tệp .env. Chạy node scripts/setup-local.mjs trước.');
for (const file of [dump, uploads]) if (!existsSync(file)) stop(`Không tìm thấy ${file}.`);

const sums = resolve(folder, 'SHA256SUMS');
if (existsSync(sums)) {
  for (const line of readFileSync(sums, 'utf8').split(/\r?\n/).filter(Boolean)) {
    const [expected, name] = line.trim().split(/\s+\*?/);
    if (await sha256(resolve(folder, name)) !== expected) stop(`${name} bị lỗi khi tải về. Hãy tải lại tệp này.`);
  }
  console.log('Tệp dữ liệu còn nguyên vẹn.');
}

compose(['up', '-d', '--wait', 'postgres']);
const users = inDatabase(`psql -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Atc "SELECT CASE WHEN to_regclass('public.users') IS NULL THEN 0 ELSE (xpath('/row/c/text()', query_to_xml('SELECT count(*) AS c FROM users', false, true, '')))[1]::text::int END"`, { capture: true });
if (Number(users) > 0 && !replace) stop(`Database đang có ${users} tài khoản. Sao lưu trước, rồi thêm --replace nếu chắc chắn muốn thay toàn bộ dữ liệu.`);

compose(['stop', 'web', 'api']);
compose(['cp', dump, 'postgres:/tmp/homelax-restore.dump']);
// Nạp vào database tạm trước. Chỉ thay database chính khi đã nạp xong không lỗi.
inDatabase(`set -e
dropdb -U "$POSTGRES_USER" --if-exists homelax_restore
createdb -U "$POSTGRES_USER" homelax_restore
pg_restore -U "$POSTGRES_USER" -d homelax_restore --no-owner --no-privileges --exit-on-error /tmp/homelax-restore.dump
dropdb -U "$POSTGRES_USER" --force "$POSTGRES_DB"
psql -q -U "$POSTGRES_USER" -d postgres -c "ALTER DATABASE homelax_restore RENAME TO \\"$POSTGRES_DB\\""
rm -f /tmp/homelax-restore.dump`);
console.log('Đã nạp database.');

compose(['build', 'api', 'web']);
compose(['run', '--rm', '--no-deps', '-T', '--user', 'root', '--entrypoint', 'sh', '-v', `${folder}:/restore:ro`, 'api', '-c',
  'tar -xf /restore/uploads.tar -C /app/public/uploads && chown -R node:node /app/public/uploads']);
console.log('Đã nạp ảnh.');

compose(['up', '-d', '--wait']);
, 'm'))?.[1].trim();
const address = setting('SITE_DOMAIN') ? `https://${setting('SITE_DOMAIN')}` : `http://localhost:${setting('WEB_PORT') || 8080}`;
console.log(`Xong. Mở ${address} và đăng nhập bằng tài khoản đang dùng trên website.`);
