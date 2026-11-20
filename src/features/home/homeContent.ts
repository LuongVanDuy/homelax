// Editorial content from the project brief: F020/E20 and F021/E21, H21.
// These figures are not live inventory totals or per-building guarantees.
export const homeBrandValues = [
  {
    title: 'Minh bạch',
    lead: 'Những gì bạn thấy là những gì bạn nhận được.',
    points: ['Ảnh & video phòng thực tế 100%', 'Giá thuê niêm yết công khai', 'Hóa đơn điện nước chi tiết'],
  },
  {
    title: 'Chất lượng',
    lead: 'Một nơi ở đáng tin để bắt đầu và phát triển cuộc sống.',
    points: ['PCCC đầy đủ 100% tòa nhà', 'Nội thất đồng bộ, bảo trì định kỳ', 'Cộng đồng cư dân văn minh'],
  },
  {
    title: 'Tận tâm',
    lead: 'Luôn có người hỗ trợ khi bạn cần.',
    points: ['Đội kỹ thuật có mặt trong 2 giờ', 'Hỗ trợ qua Zalo 24/7', 'Đồng hành suốt thời gian hợp đồng'],
  },
] as const;

export const homeBrandIntroduction = 'Không như nhà trọ tự phát hay các nền tảng chỉ kết nối, Homelax trực tiếp vận hành từng tòa nhà. Mang đến trải nghiệm thuê nhà minh bạch, an tâm và tiện lợi thông qua dịch vụ vận hành chuyên nghiệp cùng đội ngũ hỗ trợ 24/7.';

export const homeBriefMetrics = [
  { value: '200+', label: 'tòa nhà' },
  { value: '3000+', label: 'phòng' },
  { value: '5000+', label: 'cư dân' },
] as const;

// Feedback "Gộp trang chủ + về chúng tôi", vị trí 3 (2026-11-20): nguyên văn khách gửi.
export const homeAbout = {
  story: [
    'Khi một tòa nhà có người vào ở, công việc vận hành mới thực sự bắt đầu. Chủ nhà và đơn vị thầu cần theo dõi hợp đồng, thu chi, bảo trì và xử lý những việc phát sinh. Cư dân cần biết rõ mình trả những khoản nào, nhận phòng trong tình trạng ra sao và liên hệ với ai khi cần hỗ trợ.',
    'Homelax ra đời năm 2024 để đảm nhận những công việc đó. Với đội ngũ chuyên trách và phần mềm quản lý, Homelax trực tiếp vận hành tòa nhà, từ hỗ trợ tìm khách, bàn giao phòng và quản lý hợp đồng đến theo dõi thu chi, bảo trì và chăm sóc cư dân.',
    'Chủ nhà và đối tác có thể nắm được tình hình tòa nhà mà không phải tự theo sát từng đầu việc. Cư dân được thông tin rõ ràng trước khi thuê và có đầu mối hỗ trợ trong suốt thời gian ở.',
  ],
  vision: [
    'Trở thành thương hiệu Quản gia vận hành phòng trọ/CCMN được tin chọn hàng đầu tại Việt Nam, tiên phong thiết lập những chuẩn mực mới về quản lý, vận hành và khai thác tài sản cho thuê. Đồng thời, Homelax hướng tới trở thành hệ sinh thái cư dân hàng đầu Việt Nam, với 1.000.000 phòng cho thuê tiêu chuẩn cùng dịch vụ khép kín phục vụ toàn diện đời sống cư dân.',
  ],
  mission: [
    'Giải phóng chủ sở hữu khỏi gánh nặng vận hành, để mỗi tài sản được khai thác hiệu quả, gìn giữ bền vững và mỗi cư dân được sống trong một môi trường chỉn chu, an tâm.',
    'Homelax hướng tới xây dựng một thị trường nhà cho thuê chuyên nghiệp hơn, minh bạch hơn và bền vững hơn - nơi chủ sở hữu thảnh thơi đầu tư và cư dân an tâm sống tốt.',
  ],
  values: ['Chuẩn hóa', 'Minh bạch', 'Đồng hành', 'Bền vững'],
  stats: [{ value: '2024', label: 'Năm thành lập' }, { value: '1.000.000', label: 'Mục tiêu phòng cho thuê' }],
  /**
   * ID file Google Drive (PDF, chia sẻ "Bất kỳ ai có link") của hồ sơ năng lực.
   * TẠM THỜI dùng file mẫu của seodo.vn theo yêu cầu user 2026-11-20; phải thay bằng file Homelax trước khi deploy.
   */
  capabilityProfileDriveId: '1cOWj9uXZFIkETQuEyOTEU2n_gbSzK4rx' as string,
} as const;

// Feedback "Gộp trang chủ + về chúng tôi", vị trí 4 (2026-11-20). Khách chỉ gửi tiêu đề, chưa có mô tả.
export const homeWhyChoose = {
  title: 'Vì sao chọn Homelax?',
  items: [
    'Quản lý vận hành chuyên trách',
    'Minh bạch chi phí và thu chi',
    'Bàn giao phòng theo quy trình',
    'Bảo trì định kỳ',
    'Bảo đảm an ninh và PCCC',
    'Đồng hành cùng chủ nhà & cư dân',
  ],
} as const;

// Feedback "Gộp trang chủ + về chúng tôi", vị trí 5 (2026-11-20). Thứ tự khách chốt: VietNamNet → CafeBiz → Kenh14.
// CafeBiz/Kenh14 là bài thật về Homelax (18/11/2026). VietNamNet là BÀI MẪU về chung cư mini, không nhắc Homelax;
// thay bằng bài thật của khách trước khi deploy. Ảnh là og:image của chính bài báo (CDN báo, tải không gửi referrer).
export const homePress = {
  title: 'Homelax qua góc nhìn báo chí',
  articles: [
    {
      outlet: 'VietNamNet',
      title: '\'Chung cư mini\' chỉ được cho thuê, không bán',
      url: 'https://vietnamnet.vn/chung-cu-mini-chi-duoc-cho-thue-khong-ban-2195673.html',
      image: 'https://static-images.vnncdn.net/files/publish/2023/9/30/chung-cu-mini-chi-duoc-cho-thue-khong-ban-237.jpeg?width=0&s=2ZpEOTWZ_kD4aPLg8_q2UA',
    },
    {
      outlet: 'CafeBiz',
      title: 'Xuất hiện mô hình quản gia Homelax - Giải phóng gánh nặng vận hành cho chủ trọ và đơn vị thầu',
      url: 'https://cafebiz.vn/xuat-hien-mo-hinh-quan-gia-homelax-giai-phong-ganh-nang-van-hanh-cho-chu-tro-va-don-vi-thau-176261118180010241.chn',
      image: 'https://cafebiz.cafebizcdn.vn/thumb_w/1200/162123310254002176/2026/11/18/photo1794911969959-1794911971479930284464-1794999613808410345734.jpg',
    },
    {
      outlet: 'Kenh14',
      title: 'Trải nghiệm thuê nhà "hệ an tâm": Phòng đẹp, giá hời đã đủ để "chốt đơn"?',
      url: 'https://kenh14.vn/trai-nghiem-thue-nha-he-an-tam-phong-dep-gia-hoi-da-du-de-chot-don-215261118173139109.chn',
      image: 'https://kenh14cdn.com/thumb_w/1200/203336854389633024/2026/11/18/avatar1794997955350-17949979559471200215645.png',
    },
  ],
} as const;

// Feedback "Gộp trang chủ + về chúng tôi", vị trí 6 (2026-11-20). KHÁCH CHƯA GỬI VIDEO KOC.
// Bốn YouTube Shorts dưới đây là VIDEO MẪU công khai về phòng trọ Hà Nội, không nhắc Homelax;
// thay bằng video KOC thật trước khi deploy. Tiêu đề rút gọn từ tiêu đề gốc (bỏ hashtag), tên kênh giữ nguyên.
const youtubeShort = (id: string, title: string, creator: string) => ({
  title, creator, url: `https://www.youtube.com/shorts/${id}`, cover: `https://i.ytimg.com/vi/${id}/oar2.jpg`,
});

export const homeKocVideos = {
  title: 'Homelax qua trải nghiệm của KOC',
  videos: [
    youtubeShort('KWPN3Ko6UiU', 'Room tour: Phòng trọ 3 triệu ở Hà Nội sẽ có gì?', 'Thu Thảo Nguyễn'),
    youtubeShort('3ya225FQPhw', 'Căn phòng trọ 1tr7 ở Hà Nội', 'Pháp Luật Xã Hội'),
    youtubeShort('IaDDMBCxihI', 'Quân Nger trải nghiệm phòng trọ tệ nhất Hà Nội sẽ như thế nào?', 'Quân Nger'),
    youtubeShort('lvSFc5tXTt0', 'Khi tôi thuê phòng trọ giá rẻ', 'Cáo Nhỏ Channel'),
  ],
  /** Nút "Xem thêm video" chỉ hiện khi có hơn 3 video; dẫn tới kênh TikTok Homelax trong cấu hình footer. */
  visibleCount: 3,
} as const;

// Feedback "Gộp trang chủ + về chúng tôi", vị trí 7 (task 8–9, 2026-11-20).
export const homeConnect = {
  title: 'Kết nối với Homelax',
  links: [
    { label: 'Tìm phòng & đặt lịch xem ngay', to: '/tim-phong' },
    { label: 'Tìm hiểu dịch vụ quản gia vận hành phòng trọ/CCMN', to: '/chu-nha' },
    { label: 'Đăng ký CTV sale phòng nhận hoa hồng', to: '/cong-tac-vien' },
  ],
  formTitle: 'Đăng ký hỗ trợ nhanh',
} as const;
