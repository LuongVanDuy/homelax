import { useState } from 'react';
import { Box, ButtonBase, Divider, ListItemText, Menu, MenuItem, Typography } from '@mui/material';
import { Check } from 'lucide-react';
import type { RoomType, RoomUnit, RoomUnitStatus } from '@tinyhouse/contracts';
import { toast } from '../../../lib/toast';
import { useUpdateRoomUnitMutation } from '../api';
import { roomErrorMessage, unitStatusLabel } from '../roomPresentation';

const MAX_VISIBLE = 10;
const CHOICES: RoomUnitStatus[] = ['available', 'occupied', 'maintenance'];
const DOT: Record<RoomUnitStatus, string> = {
  available: 'success.main', occupied: 'info.main', maintenance: 'warning.main', archived: 'text.disabled',
};

/** Every unit is one tap away from its next status; the long room form is only for real edits. */
export function UnitStatusChips({ room, onEdit }: { room: RoomType; onEdit: () => void }) {
  const mutation = useUpdateRoomUnitMutation();
  const [menu, setMenu] = useState<{ anchor: HTMLElement; unit: RoomUnit } | null>(null);
  const units = room.roomUnits.filter((unit) => unit.status !== 'archived');
  const locked = room.lifecycleStatus === 'archived';

  const change = async (status: RoomUnitStatus) => {
    if (!menu || mutation.isPending) return;
    const { unit } = menu;
    setMenu(null);
    if (unit.status === status) return;
    try {
      await mutation.mutateAsync({ roomTypeId: room.id, unitId: unit.id, data: { code: unit.code, status, availableFrom: null } });
      toast.success(`Căn ${unit.code}: ${unitStatusLabel(status).toLowerCase()}.`);
    } catch (error) {
      toast.error(roomErrorMessage(error));
    }
  };

  if (!units.length) return <ButtonBase onClick={(event) => { event.stopPropagation(); onEdit(); }} sx={{ minHeight: 32, borderRadius: 1, color: 'primary.main', fontSize: 13, fontWeight: 700 }}>
    Thêm mã căn
  </ButtonBase>;

  return <Box onClick={(event) => event.stopPropagation()} onKeyDown={(event) => event.stopPropagation()}
    sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.75 }}>
    {units.slice(0, MAX_VISIBLE).map((unit) => <ButtonBase key={unit.id} disabled={locked || mutation.isPending}
      aria-haspopup="menu" aria-label={`Căn ${unit.code}, ${unitStatusLabel(unit.status)}. Đổi trạng thái`}
      onClick={(event) => setMenu({ anchor: event.currentTarget, unit })}
      sx={{ minHeight: 32, px: 1, gap: 0.75, border: 1, borderColor: 'divider', borderRadius: 1, fontSize: 13, fontWeight: 700,
        '@media (pointer: coarse)': { minHeight: 40, px: 1.25 }, '&:hover, &:focus-visible': { bgcolor: 'action.hover' } }}>
      <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: DOT[unit.status] }} />
      {unit.code}
    </ButtonBase>)}
    {units.length > MAX_VISIBLE && <ButtonBase onClick={onEdit} sx={{ minHeight: 32, px: 1, borderRadius: 1, fontSize: 13, color: 'text.secondary' }}>
      +{units.length - MAX_VISIBLE} căn
    </ButtonBase>}
    <Menu anchorEl={menu?.anchor} open={Boolean(menu)} onClose={() => setMenu(null)}>
      <Typography variant="caption" color="text.secondary" sx={{ px: 2, py: 0.5, display: 'block' }}>Căn {menu?.unit.code}</Typography>
      {CHOICES.map((status) => <MenuItem key={status} selected={menu?.unit.status === status} onClick={() => void change(status)} sx={{ minHeight: 44, gap: 1.25 }}>
        <Box component="span" sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: DOT[status] }} />
        <ListItemText primary={unitStatusLabel(status)} />
        {menu?.unit.status === status && <Check size={16} />}
      </MenuItem>)}
      <Divider />
      <MenuItem onClick={() => { setMenu(null); onEdit(); }} sx={{ minHeight: 44 }}>Sửa mã căn hoặc ngày trống</MenuItem>
    </Menu>
  </Box>;
}

export function UnitStatusLegend() {
  return <Box sx={{ display: 'flex', gap: 2, flexWrap: 'wrap', px: 2.5, pb: 1.5 }}>
    {CHOICES.map((status) => <Typography key={status} variant="caption" color="text.secondary" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.75 }}>
      <Box component="span" sx={{ width: 8, height: 8, borderRadius: '50%', bgcolor: DOT[status] }} />{unitStatusLabel(status)}
    </Typography>)}
    <Typography variant="caption" color="text.secondary">Bấm vào mã căn để đổi trạng thái.</Typography>
  </Box>;
}
