import { Button, Stack, Typography } from '@mui/material';
import type { AffiliateRoomTypeQuote } from '@tinyhouse/contracts';

export function SalesRoomCommission({ quote, loading, retry }: {
  quote?: AffiliateRoomTypeQuote;
  loading: boolean;
  retry?: () => void;
}) {
  return <Stack spacing={0.35} sx={{ mt: 0.5 }}>
    <Typography variant="caption" sx={{ fontWeight: 700 }}>Hoa hồng ước tính theo 1 tháng tiền thuê</Typography>
    {loading ? <Typography variant="caption" color="text.secondary" role="status">Đang tải hoa hồng…</Typography>
      : retry ? <Button size="small" onClick={retry} sx={{ alignSelf: 'flex-start', minHeight: 44 }}>Thử tải lại hoa hồng</Button>
      : !quote ? <Typography variant="caption" color="text.secondary">Chưa có dữ liệu cho loại phòng này.</Typography>
      : quote.quotes.length === 0 ? <Typography variant="caption" color="text.secondary">Chưa có tỷ lệ theo phòng cho nhóm tài khoản này. Liên hệ quản trị để kiểm tra nhóm CTV.</Typography>
      : quote.quotes.map(rate => <Typography key={`${rate.group}-${rate.months}`} variant="caption" color="text.secondary">
        HĐ {rate.months} tháng · {rate.percent === null ? 'Chưa có chính sách' : `${rate.percent.toLocaleString('vi-VN')}%`}
        {rate.amountVnd !== null && <> · <strong>{rate.amountVnd.toLocaleString('vi-VN')} đ</strong></>}
      </Typography>)}
  </Stack>;
}
