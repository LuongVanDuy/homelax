import { phrases } from '../../lib/phrases';

/** Landlord & operator landing copy from the 2026-10-29 reference design (AI Studio "Homelax Chủ nhà & Thầu"). */
export const landlordHero = {
  eyebrow: phrases('Dành cho chủ nhà | & đơn vị thầu'),
  title: phrases('Chọn quản gia'),
  highlight: phrases('Trọn thảnh thơi'),
  description: [
    'Homelax là đơn vị quản gia vận hành phòng trọ/ccmn, thay chủ nhà chăm lo toàn diện hoạt động cho thuê, quản lý tài sản và chăm sóc cư dân.',
    'Với đội ngũ chuyên trách, quy trình chuẩn hóa và công nghệ quản lý minh bạch, Homelax giúp tối ưu hiệu quả vận hành, hướng tới dòng tiền bền vững và mang lại sự thảnh thơi cho chủ nhà.',
  ],
  benefits: [
    'Không còn tất bật xử lý công việc vận hành mỗi ngày',
    'Tài sản được chăm sóc, cư dân được hỗ trợ tận tâm',
    'Minh bạch thu chi, kiểm soát hiệu quả khai thác',
  ],
  primaryCta: 'Nhận tư vấn miễn phí',
  secondaryCta: 'Khám phá dịch vụ quản gia',
} as const;

export const landlordPainPoints = {
  eyebrow: '2 vai trò 1 bài toán vận hành',
  title: phrases('Bạn đang'),
  highlight: phrases('đau đầu | ở khâu nào?'),
  roles: [
    {
      label: '01 / Chủ sở hữu tài sản',
      title: phrases('Có nhà | cho thuê, | nhưng | lúc nào | cũng | phải | tự lo?'),
      description: 'Bạn muốn tài sản tạo dòng tiền, không phải tạo thêm một công việc toàn thời gian.',
      cta: 'Tôi là chủ nhà',
      role: 'owner',
      items: [
        { icon: 'home', title: phrases('Phòng trống, | doanh thu | không đều'), description: 'Tự đăng tin, dẫn khách, xử lý phòng trống trong khi chi phí vận hành vẫn phát sinh.' },
        { icon: 'phone', title: phrases('Việc | lớn nhỏ | tìm đến | cả ngày'), description: 'Điện nước, hỏng hóc, phản ánh của cư dân đều cần bạn đứng ra xử lý.' },
        { icon: 'calculator', title: phrases('Thu chi | và | tình trạng | tài sản | khó nắm'), description: 'Tiền thuê, công nợ, sửa chữa nằm rải rác ở nhiều bảng và tin nhắn.' },
        { icon: 'shield', title: phrases('Lo ngại | rủi ro | khi giao | vận hành'), description: 'Muốn có người quản lý thay nhưng vẫn cần quyền kiểm soát, báo cáo và trách nhiệm rõ ràng.' },
      ],
    },
    {
      label: '02 / Đơn vị thầu, đơn vị khai thác',
      title: phrases('Phòng | đã kín, | nhưng | vận hành | vẫn làm | bạn | mất tiền?'),
      description: 'Lấp đầy phòng mới là bước đầu. Giữ khách, giữ uy tín và kiểm soát chi phí mới là bài toán dài hạn.',
      cta: 'Tôi là đơn vị thầu khai thác',
      role: 'operator',
      items: [
        { icon: 'users', title: phrases('Khách thuê | không | hài lòng, | khó giữ lâu'), description: 'Phản hồi chậm, trải nghiệm thiếu nhất quán khiến khách ngại tái ký, dễ chuyển đi.' },
        { icon: 'alert', title: phrases('Một | sự cố | nhỏ | có thể | ảnh hưởng | uy tín'), description: 'Điện nước, vệ sinh, kỹ thuật không xử lý kịp khiến đơn vị khai thác bị phàn nàn.' },
        { icon: 'layers', title: phrases('Nhiều | tòa nhà, | quy trình | càng rối'), description: 'Nhân sự, lịch bảo trì, công nợ và việc bàn giao khó theo sát bằng cách làm thủ công.' },
        { icon: 'file', title: phrases('Sổ sách, | hóa đơn | và thuế | gây | áp lực'), description: 'Hoạt động kinh doanh cần dữ liệu thu chi, chứng từ rõ ràng để đối soát và phối hợp kê khai thuế.' },
      ],
    },
  ],
  conclusion: {
    before: 'Lấp đầy phòng mới chỉ là ',
    first: 'bước đầu',
    middle: '. Duy trì chất lượng dịch vụ, giữ chân khách thuê, kiểm soát chi phí và bảo vệ dòng tiền mới là ',
    second: 'bài toán dài hạn',
    after: ' mà cả chủ nhà lẫn đơn vị thầu cần giải quyết!',
  },
} as const;

export const landlordModel = {
  title: phrases('Quản gia | Homelax'),
  subtitle: phrases('Mô hình | quản lý | & vận hành | tối ưu'),
  highlight: '10+1',
  stats: [
    { value: '10', label: 'Nhân sự chuyên môn phối hợp' },
    { value: '01', label: 'Hệ thống phần mềm quản lý' },
  ],
  features: [
    { icon: 'users', title: phrases('Có | nhân sự | phụ trách | đúng | chuyên môn | thay vì | tự ôm việc'), description: 'Công việc được phân công đúng chuyên môn, giảm cảnh chủ nhà và đơn vị thầu phải tự xử lý mọi phát sinh.' },
    { icon: 'workflow', title: phrases('Quy trình | rõ ràng | từ | tiếp nhận | đến | xử lý'), description: 'Phản ánh của cư dân được tiếp nhận, phân công và theo dõi, hạn chế chậm trễ làm mất uy tín.' },
    { icon: 'monitor', title: phrases('Dữ liệu | tập trung, | hạn chế | thất thoát'), description: 'Hợp đồng, công nợ và thu chi được quản lý có hệ thống, dễ theo dõi và đối soát.' },
    { icon: 'clipboard', title: phrases('Giao | vận hành | nhưng | vẫn | nắm quyền | theo | phạm vi | hợp tác'), description: 'Trách nhiệm, quyền phê duyệt và chế độ báo cáo được thống nhất rõ theo phạm vi hợp tác.' },
  ],
  cta: {
    title: phrases('Đừng để | một | tòa nhà | tốt | bị | kéo lùi | bởi | khâu | vận hành!'),
    description: 'Homelax đồng hành cùng chủ nhà và đơn vị thầu tháo gỡ những điểm nghẽn trong quản lý cư dân, xử lý sự cố và kiểm soát dòng tiền.',
    label: 'Nhận tư vấn miễn phí',
  },
} as const;

export const landlordServiceGroups = {
  eyebrow: phrases('Dành cho | chủ nhà | & đơn vị thầu | khai thác'),
  title: phrases('6 Nhóm | Công Việc | Vận Hành | Thiết Yếu'),
  description: 'Không chỉ là tìm khách và lấp phòng. Từ quản lý cư dân, kỹ thuật đến đối soát thu chi và hồ sơ thuế, Homelax hỗ trợ những công việc phát sinh hằng ngày để chủ nhà an tâm hơn và đơn vị thầu khai thác vận hành bài bản hơn.',
  detailsLabel: 'Hạng mục chi tiết:',
  // Groups 01–02 copy the AI Studio mockup; 03–06 are drafted in the same voice and still need the client's sign-off.
  items: [
    { icon: 'users', title: phrases('Quản lý | Cư dân | & Hợp đồng'), details: [
      'Tiếp nhận, bàn giao phòng và quản lý hồ sơ cư dân',
      'Theo dõi hợp đồng, lịch thanh toán, gia hạn và thanh lý',
      'Ghi nhận phản hồi, phân công xử lý để cải thiện trải nghiệm khách thuê',
    ] },
    { icon: 'wrench', title: phrases('Kỹ thuật | & Bảo trì | Tài sản'), details: [
      'Lập lịch kiểm tra điện, nước, thiết bị và hạng mục chung',
      'Tiếp nhận sự cố, điều phối nhân sự và theo dõi tiến độ khắc phục',
      'Ghi nhận hiện trạng, vật tư và chi phí sửa chữa để dễ đối soát',
    ] },
    { icon: 'shield', title: phrases('An ninh, | An toàn | & PCCC'), details: [
      'Quản lý ra vào, khóa cửa, camera và an ninh khu vực chung',
      'Kiểm tra định kỳ thiết bị PCCC, lối thoát hiểm và hệ thống điện',
      'Phổ biến nội quy an toàn, phối hợp xử lý khi có sự cố',
    ] },
    { icon: 'scale', title: phrases('Hồ sơ | Vận hành | & Phối hợp | Pháp lý'), details: [
      'Lưu trữ hợp đồng, biên bản bàn giao và hồ sơ cư dân',
      'Hỗ trợ thủ tục lưu trú và phối hợp với chính quyền địa phương',
      'Cập nhật hồ sơ vận hành, PCCC theo yêu cầu quản lý',
    ] },
    { icon: 'landmark', title: phrases('Thu Chi, | Công Nợ | & Hỗ trợ | Thuế'), details: [
      'Thu tiền thuê, điện nước, phí dịch vụ và theo dõi công nợ',
      'Ghi nhận chi phí vận hành, sửa chữa kèm chứng từ',
      'Tổng hợp số liệu theo kỳ để đối soát và phối hợp kê khai thuế',
    ] },
    { icon: 'trending', title: phrases('Khai thác | Phòng | & Giữ chân | Khách thuê'), details: [
      'Đăng tin, dẫn khách xem phòng và lấp đầy phòng trống',
      'Chăm sóc cư dân, tiếp nhận phản hồi để tăng tỷ lệ tái ký',
      'Theo dõi tỷ lệ lấp đầy, đề xuất giá thuê phù hợp thị trường',
    ] },
  ],
  banner: {
    title: phrases('Chủ nhà | an tâm | tài sản. | Đơn vị thầu | chủ động | kinh doanh.'),
    highlight: phrases('Homelax | hỗ trợ | vận hành, | chăm sóc | khách thuê | và | kiểm soát | thu chi.'),
    label: 'Nhận tư vấn vận hành',
  },
} as const;

export const landlordCases = {
  title: phrases('Đánh giá | thực tế | từ | cư dân | và | chủ nhà/chủ đầu tư'),
  note: '* Dữ liệu vận hành thực tế được ghi nhận trong giai đoạn hoạt động dưới thương hiệu Tiny Houses, nay là Homelax.',
  swipeHint: 'Vuốt hoặc bấm nút để lướt',
  /** Label for the owner/operator testimonials, which are illustrative samples rather than signed statements. */
  sampleLabel: 'Bản mẫu',
  roles: {
    'Chủ nhà': { badge: 'Chủ sở hữu', caption: 'Ý kiến đóng góp từ đại diện chủ nhà' },
    'Chủ thầu': { badge: 'Đơn vị thuê thầu', caption: 'Ý kiến đóng góp từ đại diện chủ thầu' },
  },
  items: [
    { id: '#01', code: 'PA144767', title: phrases('Xử lý | điều hòa | rò rỉ | nước'), completedOn: '17/10/2026', rating: 5, comment: 'tuyệt' },
    { id: '#02', code: 'PA143567', title: phrases('Xử lý | sự cố | nút | thang máy | tầng 7'), completedOn: '12/10/2026', rating: 5, comment: '' },
    { id: '#03', code: 'PA142522', title: phrases('Hỗ trợ | yêu cầu | về | thời hạn | thanh toán | tiền thuê'), completedOn: '04/10/2026', rating: 5, comment: '' },
    { id: '#04', code: 'PA141036', title: phrases('Xử lý | bình nóng lạnh | không có | nước nóng'), completedOn: '28/09/2026', rating: 5, comment: '' },
    { id: '#05', code: 'PA140616', title: phrases('Xử lý | vòi nước | rò rỉ | và | vòi hoa sen'), completedOn: '24/09/2026', rating: 5, comment: '' },
    { id: '#06', code: 'PA140364', title: phrases('Xử lý | bồn cầu | rò rỉ | nước'), completedOn: '23/09/2026', rating: 5, comment: '' },
    { id: '#07', code: 'PA139821', title: phrases('Hỗ trợ | lắp thêm | bóng đèn | trong phòng'), completedOn: '20/09/2026', rating: 5, comment: '' },
    { id: '#08', code: 'PA135569', title: phrases('Hỗ trợ | tìm | mũ bảo hiểm | thất lạc'), completedOn: '24/08/2026', rating: 5, comment: '' },
    { id: '#09', code: 'PA135671', title: phrases('Hỗ trợ | khóa phòng | khi | cư dân | vắng nhà'), completedOn: '24/08/2026', rating: 5, comment: '' },
    { id: '#10', code: 'PA134982', title: phrases('Xử lý | bồn cầu | và | ống nước | chậu rửa'), completedOn: '19/08/2026', rating: 5, comment: '' },
  ],
  feedbacks: [
    { kind: 'Chủ nhà', name: 'Chị Nguyễn Thu Hà', title: phrases('Không còn | phải | tự mình | xử lý | mọi | sự cố'), quote: '“Trước đây có hôm đang đi làm mà khách gọi liên tục, lúc thì hỏng điều hòa, lúc lại đường nước có vấn đề. Có nhà cho thuê tưởng nhàn mà lúc nào cũng phải để ý điện thoại. Từ khi có Homelax phụ trách vận hành, các yêu cầu của khách đều có người tiếp nhận và theo dõi xử lý, tôi đỡ phải trực tiếp chạy đi giải quyết từng việc như trước.”' },
    { kind: 'Chủ thầu', name: 'Anh Lê Quốc Hưng', title: phrases('Phòng kín | nhưng | khách | vẫn | có thể | chuyển đi'), quote: '“Làm nhà cho thuê không phải cứ lấp kín phòng là xong. Có những sự cố nhỏ nhưng nếu xử lý chậm, khách khó chịu rồi chuyển đi thì rất mất công tìm khách mới. Từ khi có Homelax hỗ trợ tiếp nhận và theo dõi phản ánh, công việc chăm sóc cư dân bài bản hơn, mình cũng đỡ lo chuyện khách phàn nàn mà không ai xử lý.”' },
    { kind: 'Chủ nhà', name: 'Anh Phạm Minh Đức', title: phrases('Có | doanh thu | nhưng | không biết | tiền | đang | đi đâu'), quote: '“Trước tôi tự quản lý thu tiền phòng, điện nước, rồi các khoản sửa chữa nên cuối tháng đối soát rất mất thời gian. Có những khoản phát sinh nhỏ nhưng cộng lại cũng đáng kể. Điều tôi thấy tiện khi làm việc với Homelax là thông tin thu chi và công nợ được tập hợp rõ ràng hơn, cần kiểm tra khoản nào cũng có cơ sở để đối chiếu.”' },
    { kind: 'Chủ thầu', name: 'Anh Trần Hải Nam', title: phrases('Càng | mở rộng | kinh doanh, | càng khó | quản lý'), quote: '“Quản lý một tòa thì còn tự xoay xở được, nhưng khi có thêm nhiều phòng, nhiều đầu việc phát sinh cùng lúc là bắt đầu rối. Nhân viên báo một kiểu, khách phản ánh một kiểu, mình lại phải đứng giữa xử lý. Có Homelax hỗ trợ phân công và theo dõi công việc, tôi dễ nắm tình hình hơn mà không phải tự mình kiểm tra từng việc nhỏ.”' },
    { kind: 'Chủ nhà', name: 'Chị Vũ Ngọc Lan', title: phrases('Muốn giao | quản lý | nhưng | sợ mất | quyền | kiểm soát'), quote: '“Ban đầu tôi khá ngại giao tòa nhà cho đơn vị bên ngoài, vì sợ không sát sao thì tài sản xuống cấp mà mình không biết. Sau khi hợp tác, điều tôi quan tâm nhất là các vấn đề phát sinh được cập nhật, những việc cần quyết định vẫn trao đổi với chủ nhà. Có người hỗ trợ vận hành nhưng mình vẫn nắm được tình hình tài sản.”' },
    { kind: 'Chủ thầu', name: 'Chị Đỗ Thanh Huyền', title: phrases('Kinh doanh | có | doanh thu | nhưng | sổ sách | lại là | áp lực'), quote: '“Điều khiến tôi đau đầu không chỉ là quản lý khách thuê mà còn là tiền phòng, công nợ, chi phí sửa chữa và chứng từ để làm sổ sách, kê khai thuế. Trước đây tổng hợp các khoản này khá mất công. Khi có Homelax hỗ trợ quản lý dữ liệu thu chi, mình dễ đối soát hơn và thuận tiện hơn khi chuẩn bị thông tin cho kế toán.”' },
  ],
} as const;

export const landlordValues = {
  title: phrases('Cùng 1 | Giải Pháp,'),
  highlight: phrases('2 Giá Trị | Thiết Thực'),
  columns: [
    {
      label: 'Dành cho chủ nhà',
      title: phrases('Yên tâm | về | tài sản. | Chủ động | về | dòng tiền.'),
      items: [
        { icon: 'home', title: phrases('Tài sản | được | theo dõi | thường xuyên'), description: 'Có lịch kiểm tra, bảo trì và đầu mối tiếp nhận vấn đề phát sinh.' },
        { icon: 'file', title: phrases('Nắm rõ | thu chi | và | công nợ'), description: 'Dễ đối soát tiền thuê, phí dịch vụ và chi phí vận hành theo kỳ báo cáo.' },
        { icon: 'shield', title: phrases('Bớt việc | nhưng | không mất | quyền | kiểm soát'), description: 'Phạm vi trách nhiệm, các khoản cần phê duyệt và cách phối hợp được thống nhất rõ.' },
      ],
    },
    {
      label: phrases('Dành cho | đơn vị thầu / | đơn vị khai thác'),
      title: phrases('Giữ | khách thuê. | Giữ | uy tín. | Quản lý | có | số liệu.'),
      items: [
        { icon: 'users', title: phrases('Trải nghiệm | cư dân | nhất quán | hơn'), description: 'Có kênh tiếp nhận phản hồi và quy trình xử lý, hỗ trợ duy trì quan hệ với khách thuê.' },
        { icon: 'wallet', title: phrases('Kiểm soát | chi phí | và | công nợ'), description: 'Theo dõi các khoản thu, chi và đầu việc phát sinh để hạn chế bỏ sót.' },
        { icon: 'receipt', title: phrases('Dữ liệu | sẵn | cho | đối soát, | kế toán | và thuế'), description: 'Tổng hợp thông tin, chứng từ theo phạm vi hỗ trợ để giảm áp lực sổ sách khi vận hành nhiều phòng.' },
      ],
    },
  ],
} as const;

export const landlordSteps = {
  title: phrases('Tiếp Nhận | Vận Hành'),
  highlight: '4 Bước',
  items: [
    { title: 'Trao đổi nhu cầu', description: 'Chủ nhà hoặc đơn vị thầu chia sẻ loại hình, số phòng và vấn đề đang gặp trong vận hành.' },
    { title: 'Khảo sát hiện trạng', description: 'Rà soát tình hình phòng, cư dân, công nợ, kỹ thuật và cách quản lý đang áp dụng.' },
    { title: 'Thống nhất phương án', description: 'Làm rõ phạm vi công việc, người phụ trách, báo cáo, chi phí và quyền phê duyệt trước khi ký kết.' },
    { title: phrases('Bàn giao | & phối hợp | vận hành'), description: 'Tiếp nhận dữ liệu, thống nhất quy trình xử lý và theo dõi kết quả theo lịch báo cáo đã thỏa thuận.' },
  ],
} as const;

export const landlordFaqs = {
  title: phrases('Chủ Nhà | & Đơn Vị Thầu | Thường Hỏi Gì?'),
  items: [
    { question: phrases('Homelax | làm việc | với | chủ sở hữu | hay cả | đơn vị thầu | đang thuê | khai thác?'), answer: 'Cả hai. Chủ nhà có thể cần một đơn vị hỗ trợ vận hành và bảo vệ tài sản. Đơn vị thầu hoặc doanh nghiệp khai thác có thể cần chuẩn hóa chăm sóc cư dân, kỹ thuật, thu chi và báo cáo. Phạm vi công việc sẽ được trao đổi theo hiện trạng và quyền hạn của từng bên.' },
    { question: phrases('Tòa nhà | đã | kín phòng | thì | có cần | dịch vụ | vận hành | không?'), answer: 'Lấp đầy phòng mới là bước đầu. Khi đã kín phòng, việc chăm sóc cư dân, xử lý sự cố, bảo trì và kiểm soát thu chi quyết định khả năng giữ khách và dòng tiền lâu dài. Homelax có thể hỗ trợ một phần hoặc toàn bộ các công việc này tùy nhu cầu.' },
    { question: phrases('Đơn vị thầu | có được | hỗ trợ | sổ sách, | hóa đơn | và | khai thuế | không?'), answer: 'Có. Thu chi, công nợ và hỗ trợ thuế là một trong 6 nhóm công việc vận hành. Homelax tổng hợp dữ liệu và chứng từ theo phạm vi hỗ trợ đã thống nhất để thuận tiện đối soát và phối hợp kê khai.' },
    { question: phrases('Khi giao | vận hành, | ai | quyết định | giá thuê | và khoản | sửa chữa?'), answer: 'Quyền phê duyệt được thống nhất trước khi ký kết. Chủ nhà hoặc đơn vị thầu vẫn giữ quyền quyết định các khoản theo phạm vi đã thỏa thuận; Homelax đề xuất, thực hiện và báo cáo minh bạch.' },
    { question: phrases('Đang | tự quản lý | thì | chuyển sang | Homelax | có | xáo trộn | khách thuê | không?'), answer: 'Homelax khảo sát hiện trạng, tiếp nhận dữ liệu và thống nhất quy trình xử lý trước khi bàn giao, để việc chuyển đổi diễn ra theo kế hoạch và hạn chế ảnh hưởng tới cư dân.' },
    { question: phrases('Homelax | có | hỗ trợ | tìm khách | khi có | phòng trống | không?'), answer: 'Có. Khai thác phòng và giữ chân khách thuê là một trong 6 nhóm công việc Homelax hỗ trợ, bên cạnh quản lý cư dân, kỹ thuật và thu chi.' },
    { question: phrases('Chi phí | hợp tác | và cách | nhận | báo cáo | được | xác định | thế nào?'), answer: 'Chi phí, nội dung và lịch báo cáo được trao đổi theo loại hình, số phòng và phạm vi công việc, rồi thống nhất trước khi ký kết. Bạn có thể đăng ký tư vấn miễn phí để nhận phương án phù hợp.' },
  ],
} as const;

export const landlordContact = {
  title: 'Thông Tin Hợp Tác',
  hours: '08:00 – 21:00 (Thứ 2 – Chủ Nhật)',
  formTitle: phrases('Nhận Tư Vấn | Vận Hành | Phù Hợp'),
  formDescription: 'Bạn là chủ nhà hay đơn vị thầu đang khai thác? Chia sẻ vấn đề cần hỗ trợ để Homelax trao đổi phương án phù hợp với hiện trạng tòa nhà.',
  roles: { owner: 'Chủ nhà', operator: 'Đơn vị thầu / đơn vị khai thác' },
  propertyTypes: ['Chung cư mini', 'Nhà trọ / phòng trọ', 'Nhà nguyên căn', 'Khác'],
  privacy: 'Homelax bảo mật thông tin và chỉ liên hệ để tư vấn phương án theo yêu cầu của bạn.',
} as const;

export type LandlordRole = keyof typeof landlordContact.roles;
