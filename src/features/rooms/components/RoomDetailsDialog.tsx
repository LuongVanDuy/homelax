import { CmsBadge as Chip, CmsDialog, CmsDialogColumns, CmsFacts, CmsPanel, CmsPhotoGrid } from '../../../components/cms';
import { Box, Button, Stack, Typography } from '@mui/material';
import { Pencil } from 'lucide-react';
import type { RoomType } from '@tinyhouse/contracts';
import { formatMoney, unitStatusColor, unitStatusLabel } from '../roomPresentation';
import { roomDescriptionDisplayHtml } from '../roomDescription';

export function RoomDetailsDialog({ room, onClose, onEdit }: { room: RoomType; onClose: () => void; onEdit: () => void }) {
  const archived = room.lifecycleStatus === 'archived';
  return <CmsDialog title={room.type} subtitle={[room.buildingCode, room.buildingName].filter(Boolean).join(' · ')} onClose={onClose}
    badge={<Chip size="small" label={archived ? 'Đã lưu trữ' : room.status} color={archived ? 'warning' : room.vacantCount > 0 ? 'success' : 'secondary'} />}
    footer={<>
      <Button variant="outlined" color="secondary" onClick={onClose}>Đóng</Button>
      <Button variant="contained" startIcon={<Pencil size={17} />} onClick={onEdit}>Chỉnh sửa</Button>
    </>}>
    <CmsDialogColumns main={<>
      <CmsPanel title={`Ảnh phòng (${room.images.length})`}><CmsPhotoGrid images={room.images} /></CmsPanel>
      {room.description && <CmsPanel title="Mô tả">
        <Box
            sx={{
              
              fontSize: '0.875rem',
              lineHeight: 1.7,
              color: 'text.primary',
              overflowWrap: 'anywhere',
              // Text pasted from Word carries its own fonts.
              '& *': { fontFamily: 'inherit !important' },
              '& p': { my: 0.75 },
              '& p:first-of-type': { mt: 0 },
              '& p:last-of-type': { mb: 0 },
              '& ul, & ol': { my: 0.75, pl: 3 },
              '& li': { mb: 0.35 },
              '& a': { color: 'primary.main', textDecoration: 'underline' },
              '& blockquote': { my: 1, mx: 0, pl: 1.5, borderLeft: 3, borderColor: 'divider' },
              '& table': { width: '100%', borderCollapse: 'collapse', my: 1 },
              '& th, & td': { border: 1, borderColor: 'divider', p: 0.75, textAlign: 'left' },
            }}
            dangerouslySetInnerHTML={{ __html: roomDescriptionDisplayHtml(room.description) }}
          />
      </CmsPanel>}
    </>} side={<>
      <CmsPanel title="Thông tin">
        <CmsFacts items={[
          { label: 'Giá niêm yết', value: formatMoney(room.price) },
          { label: 'Diện tích', value: `${room.area} m²` },
          { label: 'Tối đa', value: `${room.maxOccupants} người` },
          { label: 'Căn trống', value: `${room.vacantCount}/${room.totalUnits}` },
        ]} />
      </CmsPanel>
      <CmsPanel title={`Danh sách căn (${room.roomUnits.length})`} flush={room.roomUnits.length > 0}>
        {!room.roomUnits.length ? <Typography variant="body2" color="text.secondary">Chưa có căn.</Typography>
          : room.roomUnits.map((unit) => <Stack key={unit.id} direction="row" sx={{ alignItems: 'center', gap: 1, px: 2, py: 1.25, borderTop: 1, borderColor: 'divider' }}>
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="body2" sx={{ fontWeight: 700 }}>{unit.code}</Typography>
              {unit.availableFrom && <Typography variant="caption" color="text.secondary">Dự kiến trống {unit.availableFrom.split('-').reverse().join('/')}</Typography>}
            </Box>
            <Chip size="small" color={unitStatusColor(unit.status)} label={unitStatusLabel(unit.status)} />
          </Stack>)}
      </CmsPanel>
    </>} />
  </CmsDialog>;
}
