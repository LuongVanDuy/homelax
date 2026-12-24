import { CmsBadge } from '../../../components/cms';
import { ConfirmDialog } from '../../../components/ui/dialogs/ConfirmDialog';
import { teamStatusLabel, type TeamStatus } from '../api/team';

export type TeamStatusChange = { id: string; name: string; status: TeamStatus };

export function TeamStatusBadge({ status }: { status: string }) {
  const label = teamStatusLabel(status);
  const color = label === 'Hoạt động' ? 'success' : label === 'Đã khóa' ? 'error' : label === 'Chờ duyệt' ? 'warning' : 'default';
  return <CmsBadge size="small" variant="outlined" label={label} color={color} />;
}

export function TeamStatusDialog({ change, loading, onClose, onConfirm }: {
  change: TeamStatusChange | null; loading: boolean; onClose: () => void; onConfirm: (change: TeamStatusChange) => void;
}) {
  const locking = change?.status === 'Đã khóa';
  return <ConfirmDialog open={Boolean(change)} title={locking ? 'Khóa tài khoản?' : 'Kích hoạt tài khoản?'}
    description={change?.name} danger={locking} loading={loading} onClose={onClose}
    onConfirm={() => { if (change) onConfirm(change); }} />;
}
