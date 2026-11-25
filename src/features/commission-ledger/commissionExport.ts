import type { CommissionHistoryItem, commissionHistoryPageSchema } from '@tinyhouse/contracts';
import type { z } from 'zod';

export function commissionRecognition(item: CommissionHistoryItem) {
  if (item.paymentStatus === 'paid') return 'Đã thanh toán';
  if (item.dealLifecycleStatus === 'cancelled' && item.rentReceivedVnd == null) return 'Đã hủy';
  if (item.commissionAmount === null || item.reviewRequired) return 'Chờ ghi nhận';
  return 'Đã ghi nhận';
}

function csvCell(value: string | number | null) {
  const plain = String(value ?? '');
  const safe = typeof value === 'string' && /^(\s*[=+\-@]|[\t\r\n])/.test(plain) ? "'" + plain : plain;
  return '"' + safe.replaceAll('"', '""') + '"';
}

export async function exportCommissionCsv(fetchPage: (page: number) => Promise<z.infer<typeof commissionHistoryPageSchema>>) {
  const first = await fetchPage(1);
  const items = [...first.items];
  for (let page = 2; page <= first.pagination.totalPages; page++) items.push(...(await fetchPage(page)).items);
  if (items.length !== first.pagination.total || new Set(items.map(item => item.id)).size !== items.length) {
    throw new Error('Dữ liệu đối soát đã thay đổi trong lúc xuất.');
  }
  const summary = new Map<string, { name: string; total: number; paid: number }>();
  for (const item of items) {
    const key = item.collaboratorId ?? '';
    const row = summary.get(key) ?? { name: item.collaboratorNameSnapshot, total: 0, paid: 0 };
    if (['Đã ghi nhận', 'Đã thanh toán'].includes(commissionRecognition(item))) row.total += item.commissionAmount ?? 0;
    if (item.paymentStatus === 'paid') row.paid += item.commissionAmount ?? 0;
    summary.set(key, row);
  }
  const rows: (string | number | null)[][] = [
    ['Mã CTV', 'Tài khoản', 'Tổng ghi nhận (VND)', 'Đã thanh toán (VND)'],
    ...Array.from(summary, ([id, row]) => [id, row.name, row.total, row.paid]),
    [],
    ['Mã giao dịch', 'Tài khoản', 'Khách', 'Tòa', 'Phòng', 'Ngày đủ điều kiện', 'Trạng thái', 'Hoa hồng (VND)'],
    ...items.map(item => [item.dealId, item.collaboratorNameSnapshot, item.customerName, item.buildingCode,
      item.roomUnitCodeSnapshot, item.eligibleAt, commissionRecognition(item), item.commissionAmount]),
  ];
  const url = URL.createObjectURL(new Blob(['\uFEFF', rows.map(row => row.map(csvCell).join(',')).join('\r\n')], { type: 'text/csv;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'homelax-doi-soat-hoa-hong.csv';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}
