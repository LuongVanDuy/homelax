import type { DealSummary } from '@tinyhouse/contracts';

export type DealStageTone = 'neutral' | 'info' | 'warning' | 'success' | 'error';

export type DealStage = {
  key: string;
  label: string;
  tone: DealStageTone;
  nextAction: string;
};

export function formatDealMoney(value: number) {
  return new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND',
    maximumFractionDigits: 0,
  }).format(value);
}

function todayVietnam() {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone: 'Asia/Ho_Chi_Minh',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === 'year')?.value || '1970';
  const month = parts.find((part) => part.type === 'month')?.value || '01';
  const day = parts.find((part) => part.type === 'day')?.value || '01';
  return `${year}-${month}-${day}`;
}

export function getDealStage(deal: DealSummary): DealStage {
  if (deal.lifecycleStatus === 'cancelled') {
    return {
      key: 'cancelled',
      label: 'Đã hủy',
      tone: 'error',
      nextAction: 'Giao dịch đã kết thúc. Dữ liệu và lịch sử vẫn được giữ.',
    };
  }

  if (!deal.contractSigned) {
    return {
      key: 'waiting-contract',
      label: 'Chờ ký hợp đồng',
      tone: 'warning',
      nextAction: 'Xác nhận hợp đồng khi khách đã ký.',
    };
  }

  if (deal.depositRequiredAmount === null || deal.depositRequiredAmount <= 0) {
    return {
      key: 'waiting-deposit-rule',
      label: 'Chờ xác định tiền cọc',
      tone: 'warning',
      nextAction: 'Nhập mức tiền cọc khách cần đóng.',
    };
  }

  if (deal.depositPaidAmount <= 0) {
    return {
      key: 'waiting-deposit',
      label: 'Đã ký · chờ cọc',
      tone: 'warning',
      nextAction: 'Ghi nhận tiền cọc khi khách thanh toán.',
    };
  }

  if (!deal.depositFullyPaid) {
    const remaining = Math.max(0, deal.depositRequiredAmount - deal.depositPaidAmount);
    return {
      key: 'partial-deposit',
      label: 'Đang cọc',
      tone: 'info',
      nextAction: `Còn thiếu ${formatDealMoney(remaining)} tiền cọc.`,
    };
  }

  if (!deal.rentalStartDate) {
    return {
      key: 'full-deposit',
      label: 'Đủ cọc',
      tone: 'success',
      nextAction: 'Cập nhật lịch thuê hoặc ngày khách vào ở.',
    };
  }

  const today = todayVietnam();
  if (deal.rentalStartDate > today) {
    return {
      key: 'waiting-move-in',
      label: 'Chờ vào ở',
      tone: 'success',
      nextAction: `Bắt đầu thuê ngày ${formatDealDate(deal.rentalStartDate)}.`,
    };
  }

  if (deal.rentalEndDate && deal.rentalEndDate < today) {
    return {
      key: 'schedule-ended',
      label: 'Hết lịch thuê',
      tone: 'warning',
      nextAction: 'Kiểm tra kết thúc thuê hoặc cập nhật lịch mới.',
    };
  }

  return {
    key: 'renting',
    label: 'Đang thuê',
    tone: 'success',
    nextAction: deal.rentalEndDate
      ? `Theo dõi đến ngày ${formatDealDate(deal.rentalEndDate)}.`
      : 'Theo dõi giao dịch và cập nhật ngày kết thúc khi xác định.',
  };
}

/** Last day of an N-month term, e.g. 2026-12-01 + 12 months → 2027-11-30. */
export function rentalEndForMonths(startDate: string, months: number) {
  const [year, month, day] = startDate.split('-').map(Number);
  if (!year || !month || !day || !Number.isInteger(months) || months <= 0) return '';
  const lastDayOfTarget = new Date(Date.UTC(year, month - 1 + months + 1, 0)).getUTCDate();
  const end = day > lastDayOfTarget
    ? new Date(Date.UTC(year, month - 1 + months, lastDayOfTarget))
    : new Date(Date.UTC(year, month - 1 + months, day - 1));
  return end.toISOString().slice(0, 10);
}

/** A reminder only: schedule and agreed term are separate facts, so staff decide which one is right. */
export function rentalTermWarning(months: number | null, startDate: string | null, endDate: string | null) {
  if (!months || !startDate || !endDate) return '';
  const expected = rentalEndForMonths(startDate, months);
  if (!expected) return '';
  const days = Math.abs(Date.parse(endDate) - Date.parse(expected)) / 86_400_000;
  return days > 7
    ? `Lịch thuê chưa khớp thời hạn hợp đồng ${months} tháng (dự kiến kết thúc ${formatDealDate(expected)}). Hãy kiểm tra lại.`
    : '';
}

export function formatDealDate(value: string) {
  const [year, month, day] = value.split('-');
  return day ? `${day}/${month}/${year}` : value;
}
