# Homelax

Website tìm phòng và CMS quản lý tòa nhà, loại phòng, phòng cụ thể, lịch hẹn và giao dịch. Stack: React 19 / Vite 8, NestJS 12, PostgreSQL 18, Node.js 24.

Repository chứa mã chạy, tài nguyên giao diện, cấu hình Docker và bản dữ liệu kho phòng thực tế đã làm sạch. GitHub lưu mã nguồn và bộ khởi tạo SQL; PostgreSQL chạy trên máy của bạn hoặc máy chủ.

Website đang triển khai: **https://homelax.vn** (`www` chuyển về domain chính). Hệ thống thật dùng dữ liệu và cấu hình riêng trên VPS; bộ SQL công khai dưới đây dành cho bản cài mới.

## Chạy toàn bộ bằng Docker

Yêu cầu: Git, Node.js 24 và Docker Engine/Desktop có Docker Compose v2 trở lên. Trên Windows, mở Docker Desktop ở chế độ Linux containers trước.

```sh
git clone https://github.com/LuongVanDuy/homelax.git
cd homelax
node scripts/setup-local.mjs
docker compose up -d --build
docker compose exec api node scripts/create-admin.mjs
```

Mở **http://localhost:8080**. Đăng nhập bằng `ADMIN_EMAIL` và `ADMIN_PASSWORD` trong file `.env` vừa tạo. Mỗi bản cài đặt có mật khẩu DB, mật khẩu admin và khóa JWT riêng; script không ghi đè `.env` đã có. Có thể sửa email/mật khẩu admin trong `.env` trước lệnh tạo admin. Lệnh này chỉ chạy khi bảng `users` còn trống, không reset tài khoản đã tồn tại.

Các dịch vụ:

| Thành phần | Địa chỉ |
| --- | --- |
| Website và API qua Nginx | http://localhost:8080 |
| Kiểm tra API/DB | http://localhost:8080/api/v2/health |
| Swagger API | http://localhost:8080/api/v2/docs |
| PostgreSQL từ máy host | 127.0.0.1:5433 |
| PostgreSQL trong mạng Compose | postgres:5432 |

```sh
docker compose ps
docker compose logs --tail=100 api postgres
docker compose stop
docker compose up -d
```

`postgres_data` lưu dữ liệu DB; `uploads` lưu ảnh mới tải lên. Chúng được giữ khi cập nhật/rebuild hoặc chạy `docker compose down`. **Không dùng `down -v` với dữ liệu cần giữ** vì nó xóa volume.

## Nạp dữ liệu bàn giao

Kho mã này không chứa dữ liệu vận hành. Database và ảnh nằm ở thư mục bàn giao riêng, gồm `database.dump`, `uploads.tar` và `SHA256SUMS`. Để ba tệp trong cùng một thư mục rồi chạy:

```sh
node scripts/restore-data.mjs <đường dẫn thư mục dữ liệu>
```

Lệnh kiểm tra tệp tải về, nạp database và ảnh, rồi mở website. Sau đó đăng nhập bằng tài khoản đang dùng trên homelax.vn, **không chạy** `create-admin.mjs`. Nếu database đã có tài khoản, lệnh dừng lại; chỉ thêm `--replace` khi chắc chắn muốn thay toàn bộ dữ liệu.

## Đưa lên máy chủ thật

Cần máy chủ Linux có Docker, Node.js 24, mở cổng 80 và 443. Trỏ bản ghi DNS của tên miền và `www` về máy chủ trước. Sau `node scripts/setup-local.mjs`, thêm vào `.env`:

```sh
COMPOSE_FILE=docker-compose.production.yml
SITE_DOMAIN=homelax.vn
```

Điền thêm phần `EMAIL_SMTP_*`, rồi chạy lệnh nạp dữ liệu ở trên. Cấu hình này dùng Caddy tự cấp HTTPS, chuyển `www` về tên miền chính và phục vụ cả sitemap, robots, canonical. Bản `docker-compose.yml` mặc định chỉ để chạy trên máy cá nhân.

Sao lưu hằng ngày bằng cron, giữ 7 bản gần nhất trong `backups/`. Nên chép thêm ra nơi khác:

```sh
0 3 * * * cd /duong-dan/homelax && sh scripts/backup.sh >> backups/backup.log 2>&1
```

Mỗi bản sao lưu dùng lại được với `scripts/restore-data.mjs`.

## Kết nối database

Thông số trong `.env`: `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_PORT`. Dùng các giá trị này trong DBeaver/pgAdmin; host `127.0.0.1`, mặc định port `5433`. PostgreSQL chỉ mở trên localhost. API trong Docker tự dùng hostname `postgres`, còn `DATABASE_URL` trong `.env` dùng cho Node chạy trực tiếp trên máy.

```sh
docker compose exec postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
```

Khi volume DB còn trống, PostgreSQL tự chạy lần lượt `database/init/001-schema.sql` và `002-catalog.sql`. Đây là schema hiện hành có 48 migration và dữ liệu đã làm sạch; không import thủ công lần hai vào database đang có dữ liệu. Khi nâng phiên bản, API chạy các migration mới trong transaction, có kiểm tra checksum các migration cũ.

## Chạy phát triển bằng Node.js

```sh
npm ci
node scripts/setup-local.mjs
docker compose up -d postgres
```

Chờ PostgreSQL healthy (`docker compose ps`), sau đó mở hai terminal tại thư mục dự án:

```sh
# Terminal 1: API ở cổng 5001
npm run server:v2
```

```sh
# Terminal 2: Vite ở cổng 5173
npm run dev
```

Tạo admin ở lần chạy đầu: `node scripts/create-admin.mjs`. Mở http://localhost:5173; Vite chuyển `/api/v2` và `/uploads` tới API ở `localhost:5001`. Nếu Docker web/API đang chạy, dừng hai dịch vụ đó trước khi chạy Node API để cùng một database chỉ có một bộ app thử nghiệm.

Kiểm tra build: `npm run build`. Kiểm tra kiểu dữ liệu API: `npm run typecheck:server:v2`. Không dùng `vite preview` làm máy chủ production vì nó không cung cấp API/proxy như bộ Docker.

## Dữ liệu đi kèm và quyền riêng tư

Bản trích xuất ngày **27/10/2026** giữ số liệu và quan hệ kho phòng thực tế: **137 tòa, 253 loại phòng, 291 phòng cụ thể**, 116 tiện ích, 16 phân loại phòng và 118 trường/cơ sở (bao gồm bản ghi chưa đủ điều kiện hiển thị). Số lượng công khai trên giao diện tùy trạng thái tòa/phòng, tọa độ và bộ lọc; không bằng tổng số dòng DB.

Để phù hợp repository công khai:

- Tên, mã và ID của tòa/phòng được thay bằng định danh mới; giữ giá, diện tích, trạng thái, nhãn và quan hệ tiện ích.
- Địa chỉ nhà được rút còn xã/phường, quận/huyện, thành phố; tọa độ được làm thô theo ô khoảng 200 m.
- Bỏ chủ nhà, người tạo, danh sách người được xem, liên hệ, ghi chú/mô tả tự do, lịch sử và media 360. Ảnh kho phòng được thay bằng ảnh minh họa đóng gói sẵn để tránh công khai ảnh/metadata hoặc phụ thuộc kho ảnh riêng.
- Các bảng tài khoản, khách hàng, CTV, lịch hẹn, giao dịch, hoa hồng, yêu cầu liên hệ, blog, audit, token và phiên đăng nhập chỉ có cấu trúc, không có bản ghi thực tế. Admin được tạo riêng sau khi cài.
- Không có `.env`, dump gốc, thư mục uploads riêng, tài liệu nội bộ hay lịch sử Git cũ trong repo.

Số lượng chi tiết nằm trong `database/manifest.json`. Đây là dữ liệu khởi tạo để chạy và phát triển, không phải bản sao vận hành để phục hồi hệ thống thật. Các biểu tượng bên thứ ba giữ thông báo giấy phép tại `public/brands/LICENSE-simple-icons.md`.

## Cấu hình email, bản đồ và máy chủ

Chỉnh `.env` trên máy chạy, không commit file này:

- Mail thông báo lịch xem và form chỉ gửi khi `NODE_ENV=production` (server thật); máy phát triển và test chỉ ghi log.
- Cấu hình SMTP dùng `EMAIL_SMTP_HOST`, `EMAIL_SMTP_PORT`, `EMAIL_SMTP_USER`, `EMAIL_SMTP_PASS` và `EMAIL_FROM`. Mã nguồn định tuyến thông báo đăng ký và tư vấn CTV đến `B2c@homelax.vn`. Thông báo tư vấn Trang chủ, Liên hệ, Chủ nhà và đặt lịch xem đi đến `mkt@homelax.vn`. Chức năng quên mật khẩu và xác thực email cần SMTP thật và `PUBLIC_APP_URL` đúng.
- Tìm địa chỉ dùng Nominatim: người dùng bấm tìm mới gửi; ứng dụng cache và giới hạn tổng khoảng một lượt/giây qua DB. Đặt `GEOCODING_USER_AGENT` có thông tin liên hệ của bản triển khai, hoặc `GEOCODING_SEARCH_URL` khi dùng máy chủ khác.
- `WEB_PORT` đổi cổng website; `POSTGRES_PORT` đổi cổng DB trên host. Nếu đổi thông tin DB, sửa đồng bộ `DATABASE_URL` cho Node chạy ngoài Docker. Mật khẩu do setup sinh chỉ có ký tự hex, an toàn khi ghép URL.
- Trên máy chủ thật dùng `docker-compose.production.yml` như mục **Đưa lên máy chủ thật**. Không mở thẳng PostgreSQL ra Internet. Mặc định `AUTH_COOKIE_SECURE=false` chỉ dành cho localhost HTTP.
- Nếu cần lấy IP thật qua proxy, chỉ khai báo IP/CIDR proxy được tin trong `TRUSTED_PROXY_CIDRS`; không dùng wildcard. Chưa cấu hình thì API dùng IP kết nối trực tiếp.

## Cập nhật, sao lưu và khôi phục

Trước khi cập nhật, tạo dump DB bên ngoài container và sao lưu volume uploads. Ví dụ dưới đây dùng được trong PowerShell và shell Linux, không chuyển dữ liệu nhị phân qua phép redirect của PowerShell:

```sh
docker compose exec postgres sh -c 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc -f /tmp/homelax.dump'
docker compose cp postgres:/tmp/homelax.dump ./homelax.dump
docker compose exec -u root api tar -czf /tmp/homelax-uploads.tar.gz -C /app/public uploads
docker compose cp api:/tmp/homelax-uploads.tar.gz ./homelax-uploads.tar.gz
git pull --ff-only
docker compose up -d --build
```

Giữ dump và ảnh ở nơi riêng, không đưa lên GitHub. Khôi phục vào **database trống mới**, dùng đúng bộ schema/dump của bản sao lưu; không import `database/init/002-catalog.sql` chồng lên dữ liệu vận hành. Có thể dùng `pg_restore` trong container PostgreSQL với tùy chọn `--no-owner --no-privileges`; đối chiếu đích trước khi chạy. Không tự xóa volume hiện có để thử lại bootstrap.

## Change Log

- 2026-12-27: Thêm bộ bàn giao: `scripts/restore-data.mjs` nạp database và ảnh vào bản cài mới, `docker-compose.production.yml` chạy máy chủ thật với HTTPS tự cấp, `scripts/backup.sh` sao lưu hằng ngày. Không đổi chức năng website.
- 2026-12-26 (bản `20261226-1`): Test và máy phát triển không còn gửi được mail thông báo tới hộp thư Homelax. Trước đó test API dùng cấu hình SMTP thật trong `.env` nên mỗi lần chạy lại gửi mail lịch xem giả (mã tòa `E2E…`).
- 2026-12-26 (bản `20261226-1`): Trang bán hàng ngoài website đổi tên thành **Tiện ích Homelax**; khung cuối trang mời vào nhóm Zalo, link nhóm nhập ở **Cài đặt gian hàng**. Trong CMS mục này vẫn tên **Gian hàng**.
- 2026-12-26 (bản `20261226-1`): Làm lại màn **Tổng quan** CMS: số liệu chính nằm một hàng trên cùng, **Việc cần làm** thành các ô hai cột có màu theo mức gấp, **Lịch xem hôm nay** nằm bên cạnh và có nút Tải lại khi lỗi. Số liệu và quyền xem không đổi.
- 2026-12-26 (bản `20261226-1`): Các nhóm trong menu CMS bấm để ẩn/hiện mục con. Ô **Đường dẫn trên website (URL)** của tòa và phòng trở lại phần thông tin chính, có hiện link trang.
- 2026-12-24 (bản `20261224-2`): Menu ngoài website chuyển **Gian hàng** ra sau **Hợp tác**, áp dụng cho cả máy tính và điện thoại.
- 2026-12-24 (bản `20261224-1`): Thêm thẻ canonical và meta robots cho từng trang công khai, `/sitemap.xml` tự sinh và `/robots.txt`. Tên miền chính bỏ `noindex` để Google lập chỉ mục; CMS, đăng nhập, tài khoản, API và bản xem thử vẫn không được lập chỉ mục.
- 2026-12-24 (bản `20261224-1`): Sửa tiêu đề Trang chủ nhảy cỡ khi vào lần đầu trên điện thoại. Trang chờ phông Inter tối đa 1,5 giây trước khi hiện, còn chữ, CSS và banner chỉnh trong CMS được máy chủ gửi sẵn trong trang.
- 2026-12-24 (bản `20261224-1`): Sắp lại menu CMS theo danh sách khách gửi: Tình trạng phòng, Blog Tin tức, Sale phòng, Tư vấn/Hợp tác, Gian hàng, CTV & Hoa hồng, Hệ thống. Trang **Người phụ trách** gộp vào **Đội ngũ CTV**: xem, lọc, phân người B2C phụ trách và khóa tài khoản ngay trong danh sách CTV.
- 2026-12-23 (bản `20261223-1`): Đồng bộ giao diện CMS. Mọi popup quản trị dùng chung một khung và mở chồng lên nhau, đóng popup sau thì về popup trước. Danh sách người, vai trò, căn có ô gõ để tìm. Trang chi tiết tài khoản, soạn bài viết, sản phẩm, cài đặt gian hàng, sao lưu, Khách của tôi và Ảnh bán phòng dùng cùng khung thẻ, tab và thanh lưu.
- 2026-12-23 (bản `20261223-1`): Menu CMS chia thành sáu nhóm. **Giao diện & CSS** thêm tab **CSS toàn website** cho từng thiết bị, có xem trước. **Mã quảng cáo** hiện trạng thái đang chạy và báo mã dán có nhận ra hay không.
- 2026-12-23 (bản `20261223-1`): Sale tự đánh dấu đã xem và dời lịch của mình; Admin B2C tra cứu và tạo khách; B2C Lead xem mọi lịch và giao dịch, không sửa (migration 58).
- 2026-12-23 (bản `20261223-1`): Tổng quan CMS có danh sách **Việc cần làm** kèm số lượng. Lịch xem, Giao dịch thuê và Tư vấn / Hợp tác lọc bằng tab. Lịch xem có thao tác nhanh ở từng dòng và nhóm **Quá giờ hẹn**. Từ yêu cầu đăng ký CTV mở thẳng form tạo tài khoản đã điền tên, số điện thoại.
- 2026-12-23 (bản `20261223-1`): Không cho chuyển căn đang thuê sang Trống/Lưu trữ khi giao dịch còn hiệu lực. Nhật ký sửa căn ghi trạng thái trước và sau. Lịch thuê có nút tính ngày kết thúc theo số tháng hợp đồng và cảnh báo khi lệch.
- 2026-12-23 (bản `20261223-1`): Bỏ vai trò `superadmin` trùng với `admin` (migration 57). Gỡ các component Trang chủ, CSS và hai thư viện không còn dùng.
- 2026-12-23: Khóa 40 tài khoản mẫu (`@example.invalid`) trên production. Không đổi code và schema. Xem [vận hành VPS](docs/vps-deployment.md).
- 2026-12-18: Phát hành **Gian hàng** trong bản `20261218-1`. Khách có thể mở trang chi tiết hoặc cửa sổ nhanh theo cài đặt CMS rồi đặt hàng qua Zalo. CMS quản lý danh mục, sản phẩm và cài đặt. Migration 56, bản sao lưu schema 43.
- 2026-12-18: Cập nhật giao diện **Gian hàng** với ảnh đầu trang, dải điểm nổi bật, bộ lọc danh mục, thẻ giảm giá, khung ưu đãi, thanh đặt Zalo trên điện thoại và khối báo giá số lượng lớn. Bộ 24 sản phẩm quà Tết và ảnh minh họa dùng ở local.

- 2026-12-10: Thêm hướng dẫn thao tác trong CMS và lối tắt theo quyền ở Tổng quan. Sửa liên kết mở lịch xem, giao dịch, hồ sơ, hoa hồng và danh sách tài khoản chờ duyệt. Bổ sung xử lý lỗi tải, lọc rỗng và trang vượt phạm vi.

- 2026-12-10: Thêm Cài đặt → Giao diện website để quản lý video review Trang chủ và CSS chữ riêng cho PC, Tablet, Mobile.

- 2026-12-10: Sửa quyền đọc Lịch sử hoa hồng và bảng kê tháng cho hai cấp B2C, đồng bộ bộ lọc CTV với phạm vi được phân công.

- 2026-12-03: Sửa lỗi lặp chữ/dấu tiếng Việt trong ô từ khóa bộ lọc tìm phòng; đã push `31fd4b5` và deploy `20261203-1` lên homelax.vn. Tái sử dụng backend, giữ DB/ảnh, dọn gói tạm và bản cũ sau kiểm chứng.

- 2026-12-02: Dọn các bản triển khai, backup và image Homelax cũ trên VPS sau khi xác minh backup local; giữ bản đang chạy, dữ liệu và cấu hình, giới hạn backup tự động còn một bản.
- 2026-12-01: Bổ sung hướng dẫn HTML theo một luồng 14 bước từ đăng ký CTV đến thanh toán; tách rõ vai trò, nguồn giới thiệu, tiền thực thu, cơ chế X cũ, hai phía duyệt và kỳ chi.
- 2026-12-01: Chuẩn bị phát hành giao diện CMS đồng bộ, nhóm menu Setting, công cụ tra hoa hồng/tạo ảnh CTV và lựa chọn Tư vấn CTV trên Trang chủ. Giữ nguyên dữ liệu vận hành và chính sách tính tiền.
- 2026-11-30: Thêm lựa chọn “Tư vấn CTV” trong form tư vấn Trang chủ, ghi nhận đúng loại tư vấn CTV ở CMS và dùng email thông báo `B2c@homelax.vn` hiện có. Cập nhật local, chưa deploy.
- 2026-11-30: Thêm tài liệu HTML riêng cho luồng CTV và hoa hồng, gồm 17 mục tra cứu và 25 ảnh chụp minh họa nhúng sẵn; dùng offline, tìm kiếm theo chức năng, phóng lớn ảnh và in tài liệu.
- 2026-11-30: Gom bốn mục vận hành vào Setting, đồng bộ nút CMS và đưa Hoa hồng theo phòng về bảng có phân trang chuẩn.
- 2026-11-30: Đồng bộ bố cục màn Đội ngũ B2C với danh sách CMS và rút gọn tên menu thành “CTV & Hoa hồng”.
- 2026-11-30: Tìm tòa theo mã hoặc tên trong công cụ tạo ảnh CTV, hiển thị hoa hồng ước tính dưới giá phòng và làm rõ giao dịch đang thiếu CTV giới thiệu.
- 2026-11-27: Thêm bốn ô dán đoạn cài GTM và đoạn chuyển đổi Google Ads trong CMS theo vị trí trên Trang chủ.
- 2026-11-26: Thêm mục Hệ thống → Mã theo dõi quảng cáo để cấu hình GTM và nhiều mã chuyển đổi Google Ads cho form tư vấn Trang chủ.
- 2026-11-26: Tăng khoảng cách giữa hai dòng tiêu đề trang Cộng tác viên và bỏ dấu chấm than.
- 2026-11-25: Giữ từ khóa và bộ lọc CMS khi quay lại tab Tòa nhà hoặc Phòng, kể cả sau khi làm mới phiên của cùng tài khoản.
- 2026-11-25: Cập nhật trang Chủ nhà theo bảng feedback, gồm ảnh banner, dải khách hàng, bố cục đánh giá và nội dung sáu nhóm dịch vụ dùng chung với form tư vấn.
- 2026-11-25: Đổi tiêu đề banner Trang chủ thành “QUẢN GIA VẬN HÀNH PHÒNG TRỌ/CCMN” và “TIÊN PHONG TẠI VIỆT NAM”.
- 2026-11-25: Tính hoa hồng bốn nhóm affiliate theo tiền thuê thực thu, cho đặt tỷ lệ riêng từng giao dịch và để trống kỳ 6 tháng chưa có chính sách.

- 2026-11-25: Cân bố cục Cam kết, mở trực tiếp trang Hợp tác Chủ nhà, cập nhật heading và FAQ CTV ngày 1 và 15. Tạo ảnh giữ lựa chọn nhiều loại phòng và căn lại các cột khi xuất PNG.
- 2026-11-25: Ghim giá trên bản đồ Tìm phòng có liên kết mở từng căn trống. Khôi phục popup tư vấn Trang chủ và thêm nút tư vấn ở chế độ Bản đồ/Chia đôi. Cập nhật ở local.
- 2026-11-25: Đổi email nhận thông báo của hai form CTV sang `B2c@homelax.vn` ở local.
- 2026-11-25: Khối báo chí Trang chủ thay bài mẫu VietNamNet bằng bài VTV về vận hành phòng trọ và chung cư mini. Cập nhật tiêu đề, ảnh và liên kết ở local.
- Đối chiếu Lark 25/11: bổ sung vai trò Marketing Lead, B2C Lead và bốn nhóm affiliate, quản lý đội ngũ B2C, banner Trang chủ, tra tỷ lệ và chi phí theo phòng, cùng đối soát và xác nhận thanh toán cho Kế toán. Số tiền báo theo phòng chờ cơ sở tính.
- 2026-11-23: Đã push `a435cb9` và deploy release `20261123-1` lên homelax.vn. Áp dụng migration 53 cho nội dung/chuyên mục tin tức và cập nhật hồ sơ năng lực. Build, TypeScript, restore thử và HTTPS/API đạt.
- 2026-11-23: Khung Hồ sơ năng lực ở Trang chủ chuyển sang file thật của Homelax ("HSNL Homelax 2111.pdf" trên Google Drive), thay file mẫu. Mới code ở local, chưa deploy.
- 2026-11-23: Thêm migration 53 cho trang Tin tức: đổi tên chuyên mục thành Cẩm nang thuê nhà / Góc nhìn chủ nhà & chủ thầu / Tin tức Homelax / Tuyển dụng, thay "Tiny Houses" bằng "Homelax" trong bài viết (giữ slug và tên pháp nhân). Chưa áp lên DB local/VPS.
- 2026-11-21: Đã push các sửa đổi đến `173efe9` và deploy release `20261121-1` lên homelax.vn. Build, TypeScript, 13 kiểm tra mục tiêu, restore thử và API production đạt. Form CTV gửi thông báo về `b2c.homelax@gmail.com`.
- 2026-11-21: Email thông báo của form trang Cộng tác viên chuyển về `b2c.homelax@gmail.com`; các form khác vẫn về `mkt@homelax.vn`. Mới code ở local, chưa deploy.
- 2026-11-20: xuất bản 63 file thay đổi tại GitHub `50afbe3` và deploy `20261120-1` lên homelax.vn. Cập nhật giao diện Trang chủ, các khối giới thiệu/báo chí/KOC và liên hệ. Build, TypeScript, restore thử, fingerprint dữ liệu và HTTPS/API đạt.
- 2026-11-21: Mọi link trên website public (menu, thẻ tòa/phòng, footer, link ngoài, menu tài khoản) mở tab mới. Link nhảy trong trang, gọi điện, email, Zalo app và tải file giữ nguyên. Mới code ở local, chưa deploy.
- 2026-11-21: Tất cả form của website (tư vấn Trang chủ, Liên hệ, Chủ nhà, CTV, đặt lịch xem) gửi email thông báo về `mkt@homelax.vn`. Đổi tiêu đề và mô tả trang, thêm thẻ chia sẻ link (Zalo/Facebook). Mới code ở local, chưa deploy.
- 2026-11-21: Trang chủ tải Google Tag Manager của khách. Sự kiện chuyển đổi Google Ads "gửi biểu mẫu khách hàng tiềm năng" chạy khi form Đăng ký hỗ trợ nhanh gửi thành công, không chạy khi chỉ xem trang. Mới code ở local, chưa deploy.
- 2026-11-21: Feedback 3:
  - Footer: câu mô tả mới, cột "Tìm phòng", "xã hội" không rớt dòng.
  - Zalo trên máy tính mở hộp chọn (app, trình duyệt, sao chép số).
  - CMS giữ ô tìm kiếm và bộ lọc khi chuyển màn.
  - Chi tiết loại phòng luôn khung 5 ảnh. Tòa có 1 ảnh thì bản đồ lên cạnh ảnh, ảnh hiển thị trọn.
  - Chọn tiện ích trong CMS theo nhóm có checkbox.
  - Bản đồ tải tile trong lúc kéo.
  - Mới code ở local, chưa deploy. Phần dữ liệu Wi-Fi và chuyên mục Tin tức chờ chốt.
- 2026-11-21: Trang Cộng tác viên dựng lại theo design ChatGPT user gửi: các dải nền xen kẽ, quyền lợi dạng lưới mở, 5 bước đánh số, một form đăng ký có Nhóm CTV / Kênh giới thiệu / Đồng ý liên hệ, FAQ dạng +/−. Sửa câu FAQ thời điểm nhận hoa hồng. Mới code ở local, chưa deploy.
- 2026-11-20: Hoàn tác theo yêu cầu: Trang chủ trở lại bản trước khi áp phong cách editorial (bỏ hai thay đổi ngay bên dưới). Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ: "Vì sao chọn Homelax?" thành ảnh lớn kèm danh sách đánh số. Ba khối Câu chuyện, Tầm nhìn – Sứ mệnh – Giá trị và Hồ sơ năng lực thống nhất một ngôn ngữ (đường kẻ mảnh, tiêu đề căn trái, bỏ hiệu ứng trang trí rời rạc). Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ đổi sang phong cách editorial: tiêu đề lớn, nền kem ấm, chia ô bằng đường kẻ mảnh thay cho thẻ đóng khung, nút dạng viên. Báo chí và Video KOC bố cục mở. Mới code ở local, chưa deploy.
- 2026-11-20: Bỏ "Về chúng tôi" khỏi header và footer. Làm lại nút liên hệ nổi (Hotline, Zalo) thành khối kính mờ, dùng icon Zalo bản màu tải từ Wikimedia Commons. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ, task 8–9: khối "Kết nối với Homelax" có 3 ô điều hướng và form "Đăng ký hỗ trợ nhanh" hiện sẵn theo kiểu trang đăng ký. Bỏ popup tư vấn tự bật và hai thẻ CTA cũ. Các section hiện dần khi cuộn. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ gỡ Bản đồ, Tìm phòng gần trường và khối "Tại sao chọn Homelax?" cũ. Nền các section còn lại xen kẽ trắng/xám. Sửa lỗi tràn ngang ở banner. Mới code ở local, chưa deploy.
- 2026-11-20: Các slider kéo được bằng chuột. Slider đánh giá trang Chủ nhà tự chạy. Lightbox ảnh vuốt hoặc kéo để đổi ảnh. Bỏ dòng chú thích và gợi ý vuốt ở slider đánh giá, bỏ các dòng ghi nguồn dạng chữ (giữ ghi công nhỏ trên bản đồ theo giấy phép OSM). Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ chỉnh theo phản hồi: banner cao hơn, nhãn số liệu in hoa. Hồ sơ năng lực dùng nội dung thương hiệu thay câu mô tả chức năng. Nút ở khối gần trường dẫn sang trang Tìm phòng. Làm lại giao diện Câu chuyện thương hiệu và Tầm nhìn – Sứ mệnh – Giá trị. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ làm mềm giao diện, giữ nguyên bố cục: bo góc và bóng nhẹ hơn, tiêu đề thoáng hơn. Số liệu thành thẻ nổi trên banner, dải giá trị dạng viên. Làm lại khung Hồ sơ năng lực, thẻ trường và khối navy. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ đồng bộ UI: các section dùng chung khung, khoảng cách, nền xen kẽ và kiểu thẻ. Hai khối cuối (chủ nhà, hỗ trợ) gộp thành hai thẻ CTA, thêm nút gọi hotline. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ, task 6: thêm khối "Homelax qua trải nghiệm của KOC" (thẻ video dọc, kéo ngang, nút Xem thêm video). Đang dùng 4 video mẫu, phải thay bằng video KOC thật trước khi deploy. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ, task 5: thêm khối "Homelax qua góc nhìn báo chí" gồm 3 thẻ báo. Bài CafeBiz và Kenh14 là bài thật về Homelax; bài VietNamNet là bài mẫu, phải thay trước khi deploy. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ, task 4: thêm khối "Vì sao chọn Homelax?" gồm 6 lý do có icon, đặt sau khối Về Homelax. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ, task 3: thêm khối Về Homelax (câu chuyện thương hiệu, tầm nhìn, sứ mệnh, giá trị cốt lõi, khung xem PDF hồ sơ năng lực qua Google Drive) ngay sau dải số liệu. Hồ sơ đang tạm dùng file mẫu, phải thay bằng file Homelax trước khi deploy. Mới code ở local, chưa deploy.
- 2026-11-20: Trang chủ (feedback gộp Trang chủ + Về chúng tôi, task 1): banner đổi slogan thành "Quản gia vận hành phòng trọ/CCMN", bỏ bộ lọc tìm phòng dưới banner. Mới code ở local, chưa deploy.
- 2026-11-17: Hai form CTV gửi thông báo email sau khi lưu yêu cầu. CMS cho sửa slug tòa nhà và loại phòng. Chuyển ghi công dữ liệu trường từ các bộ lọc xuống chân trang.
- 2026-11-10: kéo hai commit đến `cad034f` và deploy release `20261110-1` lên homelax.vn. Cập nhật Trang chủ, trang Chủ nhà và đưa tiện ích lên trước thông tin phòng. Giữ database, cấu hình VPS và 702 tệp upload; kiểm tra bản sao lưu và API production đạt.
- 2026-11-06: pull `e46d27c` (35 file) không conflict và deploy release `20261106-1` lên homelax.vn. Giữ cấu hình server, DB thật và618 ảnh; ledger51. Build/backup restore/API/ảnh đạt. Cấu hình SSH key dùng lại đã lưu riêng trên máy để không cần nhập mật khẩu mỗi lần.
- 2026-10-31: pull4 commit đến `edcf6f7`, đồng bộ9 file không conflict và deploy release `20261031-1` lên homelax.vn. Giữ Caddy/env, DB thật và433 ảnh; ledger51, không migration mới. Local/Linux build, backup restore, preflight và HTTPS/API/checksum ảnh đạt.
- 2026-10-28: deploy release `20261028-1` trên homelax.vn bằng Caddy/HTTPS, gỡ website domain cũ. Giữ dữ liệu thật và287 ảnh; rehearsal rồi áp dụng migration49–51, kiểm preflight/API/HTTPS/recreate. Cấu hình, recovery và giới hạn ở tài liệu vận hành nội bộ.
- 2026-10-28: đồng bộ local với GitHub Homelax `fcc36bf` (31 file), đối chiếu với bản xuất trước khi ghi, không có xung đột. Build API và web PASS. Có migration49–51 trong source; lượt kéo mã không chạy API/migration, không đổi DB hoặc deploy VPS.
- 2026-10-27: chuẩn bị repository Homelax chỉ gồm mã chạy, cấu hình và bộ khởi tạo dữ liệu thực tế đã làm sạch; thêm Docker web/API/PostgreSQL, tạo môi trường và admin riêng. README nội bộ trước đây được đổi thành `README.old.md` và giữ ở workspace, không xuất bản.
