import type { AuditSummary } from '@tinyhouse/contracts';
import { Button, Stack, Typography } from '@mui/material';
import { CmsDialog, CmsFacts, CmsPanel } from '../../../components/cms';
import { auditAction, auditActor, auditEntity, auditTimestamp } from '../auditPresentation';

export function AuditLogDetailsDialog({ log, onClose }: { log: AuditSummary; onClose: () => void }) {
  const timestamp = auditTimestamp(log.createdAt);
  return <CmsDialog title="Chi tiết nhật ký" subtitle={[timestamp.date, timestamp.time].filter(Boolean).join(' ')} maxWidth="sm" onClose={onClose}
    footer={<Button variant="outlined" color="secondary" onClick={onClose}>Đóng</Button>}>
    <Stack spacing={2}>
      <CmsPanel title="Nội dung">
        <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', overflowWrap: 'anywhere' }}>{log.summary || 'Không có mô tả.'}</Typography>
      </CmsPanel>
      <CmsPanel title="Thông tin">
        <CmsFacts items={[
          { label: 'Người thực hiện', value: auditActor(log) },
          { label: 'Email', value: log.userEmail },
          { label: 'Mã tài khoản', value: log.userId },
          { label: 'Thao tác', value: auditAction(log.action).label },
          { label: 'Đối tượng', value: auditEntity(log.entityType) },
          { label: 'Mã đối tượng', value: log.entityId },
          { label: 'Mã nhật ký', value: log.id },
        ]} />
      </CmsPanel>
    </Stack>
  </CmsDialog>;
}
