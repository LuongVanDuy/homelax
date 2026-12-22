import type { CmsSection } from './navigation';

type GuideSection = CmsSection | 'account';
type WorkflowGuide = { steps: readonly string[]; related?: readonly CmsSection[] };

export const workflowGuides: Partial<Record<GuideSection, WorkflowGuide>> = {
  dashboard: {
    steps: ['Xem Lịch xem hôm nay và mục Việc cần làm.', 'Bấm vào từng dòng để mở đúng danh sách cần xử lý.', 'Số bên phải là số việc đang chờ.'],
    related: ['bookings', 'deals', 'intake', 'commissionHistory'],
  },
  buildings: {
    steps: ['Bấm Thêm tòa nhà, nhập mã tòa, chủ nhà, địa chỉ và vị trí.', 'Lưu xong, hệ thống chuyển thẳng sang bước thêm phòng và mã căn.', 'Dùng Lưu trữ khi tòa ngừng khai thác nhưng cần giữ lịch sử.'],
    related: ['rooms', 'buildingAmenities', 'schools'],
  },
  rooms: {
    steps: ['Bấm vào mã căn trong danh sách để đổi Trống, Đang thuê hoặc Bảo trì.', 'Bấm Thêm phòng để nhập giá, diện tích, ảnh và các mã căn.', 'Trục, tầng, ban công ghi trong mô tả hoặc mã căn, không cần tạo kiểu phòng mới.'],
    related: ['buildings', 'roomTypeCatalog', 'roomAmenities'],
  },
  buildingAmenities: { steps: ['Thêm mục vào danh mục tiện ích.', 'Mở tòa nhà và chọn các tiện ích mà tòa có.'], related: ['buildings'] },
  schools: { steps: ['Tìm theo trường hoặc cơ sở trước khi thêm.', 'Kiểm tra tọa độ và bán kính dùng để tìm phòng gần trường.'], related: ['buildings'] },
  roomTypeCatalog: { steps: ['Chỉ thêm kiểu phòng chung như Studio, 1N1K, 2N1K.', 'Không tạo kiểu riêng cho trục, tầng hay ban công để khách lọc phòng không bị sót.'], related: ['rooms'] },
  roomAmenities: { steps: ['Bổ sung tên tiện ích vào danh mục.', 'Mở loại phòng và chọn các tiện ích của phòng đó.'], related: ['rooms'] },
  bookings: {
    steps: ['Khách gọi điện: bấm Tạo lịch xem, nhập số điện thoại để tìm hoặc thêm khách, rồi chọn căn và giờ.', 'Bấm Xác nhận khi đã liên hệ với khách, sau buổi dẫn bấm Đã xem phòng.', 'Khách muốn thuê: bấm Tạo giao dịch ngay trên dòng đó.'],
    related: ['deals', 'customers'],
  },
  deals: {
    steps: ['Mở giao dịch, làm lần lượt bốn bước: giá và thời hạn, ký hợp đồng, đặt cọc, ngày ở.', 'Màn hình tự mở bước chưa xong. Bấm vào bước khác để sửa lại.', 'Khi đã ký và đủ cọc, căn tự chuyển sang Đang thuê và khoản hoa hồng được ghi nhận.'],
    related: ['bookings', 'commissionHistory'],
  },
  intake: {
    steps: ['Mở yêu cầu mới và kiểm tra nhu cầu, số điện thoại trước khi liên hệ.', 'Chọn trạng thái theo kết quả liên hệ, ghi chú nếu cần rồi bấm Lưu xử lý.', 'Với đăng ký CTV đã xác minh, bấm Tạo tài khoản ngay trong yêu cầu.'],
    related: ['users', 'b2cTeam'],
  },
  customers: { steps: ['Tìm theo tên hoặc số điện thoại trước khi thêm hồ sơ.', 'Mở chi tiết khách để xem lịch hẹn, giao dịch và nguồn giới thiệu.'], related: ['bookings', 'deals'] },
  ctv: { steps: ['Tìm hồ sơ CTV và kiểm tra tài khoản đã liên kết.', 'Dùng tab Người phụ trách để phân người phụ trách. Xem khoản đã phát sinh ở Hoa hồng.'], related: ['users', 'b2cTeam', 'commissionHistory'] },
  b2cTeam: { steps: ['Tìm tài khoản theo tên.', 'B2C Lead có thể chọn người phụ trách. Admin B2C xử lý tài khoản thuộc đội mình.'], related: ['commissionHistory', 'roomQuotes'] },
  roomQuotes: { steps: ['Tìm theo tòa hoặc phòng rồi đối chiếu nhóm CTV và kỳ hợp đồng.', 'Mức theo phòng là tiền ước tính. Xem khoản ghi nhận thực tế ở Hoa hồng.'], related: ['commissionHistory'] },
  commissionHistory: {
    steps: ['Tìm theo tên CTV hoặc mã giao dịch. Chọn Tất cả để kiểm tra cả khoản đã ghi nhận và đã thanh toán.', 'Nếu có quyền xử lý, đọc cột Việc cần làm để bổ sung thông tin, tính tiền hoặc duyệt.', 'Xác nhận đã thanh toán sau khi tiền đã chuyển và khoản đủ điều kiện chi.'],
    related: ['roomQuotes', 'b2cTeam', 'deals'],
  },
  commissionConfig: { steps: ['Kiểm tra tỷ lệ của các vị trí đang hoạt động và vị trí nhận phần CTV.', 'Kiểm tra tổng phân bổ bằng 100% trước khi dùng cho cách tính theo cơ cấu.'], related: ['commissionHistory'] },
  myCustomers: { steps: ['Dùng liên kết giới thiệu để khách đặt lịch.', 'Mở Khách của tôi để theo dõi tiến độ và mở Hoa hồng khi khoản đã được ghi nhận.'], related: ['commissionHistory', 'salesImage'] },
  salesImage: { steps: ['Chọn ảnh một phòng hoặc ảnh danh sách phòng.', 'Tìm mã tòa, chọn phòng, kiểm tra số liên hệ và ảnh xem trước rồi tải ảnh.'], related: ['roomQuotes', 'myCustomers'] },
  shop: { steps: ['Tạo danh mục, sau đó thêm sản phẩm với ảnh, giá và mô tả.', 'Chọn trạng thái Đang hiển thị để sản phẩm xuất hiện ở trang Gian hàng.', 'Ở tab Cài đặt gian hàng, chọn kiểu mở sản phẩm, số Zalo và nội dung hai tab dùng chung.'] },
  blog: { steps: ['Tạo bài viết, điền tiêu đề, nội dung, ảnh và chuyên mục.', 'Lưu nháp để hoàn thiện. Chọn trạng thái xuất bản khi bài đã sẵn sàng.'] },
  homeBanner: { steps: ['Chọn Đổi ảnh banner và tải ảnh lên.', 'Mở Trang chủ để đối chiếu cách cắt ảnh trên máy tính và điện thoại.'], related: ['websiteAppearance'] },
  websiteAppearance: { steps: ['Vào Video review để dán link, chỉnh ảnh bìa, sắp xếp và lưu video.', 'Vào Chữ trên Trang chủ để đổi nội dung và kiểu chữ riêng cho từng thiết bị.', 'Vào CSS toàn website, chọn thiết bị và vùng cần chỉnh. Bấm Xem trước để kiểm tra, rồi Lưu CSS.'], related: ['homeBanner'] },
  websiteTracking: { steps: ['Nhập Mã GTM và mã chuyển đổi, hoặc dán nguyên đoạn mã Google vào đúng vị trí, rồi lưu.', 'Kiểm tra thẻ trên Trang chủ. Thử riêng sự kiện chuyển đổi khi có lượt gửi biểu mẫu thành công.'] },
  users: { steps: ['Tìm tài khoản trước khi tạo mới. Nếu đang duyệt đăng ký, chọn nhóm Chờ duyệt.', 'Chọn đúng vai trò và lưu trạng thái tài khoản. Với CTV, chọn luôn người phụ trách.'], related: ['permissions', 'b2cTeam'] },
  permissions: { steps: ['Mở vai trò, chọn mức dùng Lịch xem phòng và Giao dịch thuê.', 'Xem khung Người dùng sẽ thấy trong menu để biết kết quả trước khi lưu.'], related: ['users'] },
  database: { steps: ['Tải bản sao lưu để giữ một bản trước khi phục hồi.', 'Chọn tệp và chạy kiểm tra trước. Đọc kết quả đối chiếu trước khi xác nhận phục hồi.'], related: ['auditlog'] },
  auditlog: { steps: ['Lọc theo thời gian, tài khoản hoặc thao tác.', 'Mở chi tiết bản ghi để xem đối tượng và thay đổi đã ghi nhận.'] },
  account: { steps: ['Mở Thông tin cá nhân để kiểm tra tên và số liên hệ.', 'Lưu thay đổi. Dùng mục đổi mật khẩu nếu cần cập nhật thông tin đăng nhập.'] },
};
