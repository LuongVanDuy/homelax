import { useState } from 'react';
import type { StaffUnitOption } from '@tinyhouse/contracts';
import { Box, Button, Stack, TextField } from '@mui/material';
import { CmsDialog } from '../../../components/cms';
import { peopleOptions, SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { DatePickerField } from '../../../components/ui/forms/DatePickerField';
import { toast } from '../../../lib/toast';
import { CustomerPicker, type CustomerChoice } from '../../contacts/components/CustomerPicker';
import { useBookingAssigneesQuery, useCreateAdminBookingMutation } from '../api';
import { StaffUnitPicker } from './StaffUnitPicker';

function todayLocal() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function BookingCreateDialog({ initialCustomerId, onClose, onCreated }: {
  initialCustomerId?: string;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const [customer, setCustomer] = useState<CustomerChoice>(initialCustomerId ? { customerId: initialCustomerId } : null);
  const [unit, setUnit] = useState<StaffUnitOption | null>(null);
  const [appointmentDate, setAppointmentDate] = useState('');
  const [appointmentTime, setAppointmentTime] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [notes, setNotes] = useState('');
  const assigneesQuery = useBookingAssigneesQuery('');
  const createMutation = useCreateAdminBookingMutation();
  const busy = createMutation.isPending;
  const ready = Boolean(customer && unit && appointmentDate && appointmentTime);

  const submit = async () => {
    if (!customer || !unit || !ready) return;
    try {
      const created = await createMutation.mutateAsync({
        ...customer,
        roomUnitId: unit.id,
        appointmentDate,
        appointmentTime,
        appointmentTimezoneOffsetMinutes: new Date().getTimezoneOffset(),
        notes,
        assignedUserId: assignedUserId || null,
      });
      toast.success('Đã tạo lịch xem mới.');
      onCreated(created.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể tạo lịch xem.');
    }
  };

  return <CmsDialog plain title="Tạo lịch xem" maxWidth="sm" busy={busy} onClose={onClose}
      footer={<>
        <Button variant="outlined" color="secondary" onClick={onClose} disabled={busy}>Hủy</Button>
      <Button variant="contained" onClick={() => void submit()} disabled={busy || !ready}>
        {busy ? 'Đang tạo…' : 'Tạo lịch xem'}
      </Button>
      </>}>
      <Stack spacing={2.25}>
        <CustomerPicker initialCustomerId={initialCustomerId} onChange={setCustomer} disabled={busy} />
        <StaffUnitPicker label="Căn khách muốn xem" value={unit} onChange={setUnit} disabled={busy} />
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } }}>
          <DatePickerField label="Ngày xem" value={appointmentDate} minDate={todayLocal()} onChange={setAppointmentDate} disabled={busy} />
          <TextField label="Giờ xem" type="time" value={appointmentTime} disabled={busy}
            onChange={(event) => setAppointmentTime(event.target.value)}
            slotProps={{ inputLabel: { shrink: true } }} helperText="Cách hiện tại ít nhất 1 giờ." />
        </Box>
        <SearchSelect label="Người dẫn khách" people placeholder="Gõ tên để tìm, để trống nếu phân công sau" options={peopleOptions(assigneesQuery.data)}
          loading={assigneesQuery.isFetching} value={assignedUserId} onChange={setAssignedUserId} disabled={busy} />
        <TextField label="Ghi chú (không bắt buộc)" multiline minRows={2} value={notes} disabled={busy}
          onChange={(event) => setNotes(event.target.value)} />
      </Stack>
    </CmsDialog>;
}
