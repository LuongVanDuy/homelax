import { useMemo, useState } from 'react';
import { Alert, Button, Stack, TextField, Typography } from '@mui/material';
import { CmsDialog } from '../../../components/cms';
import { BOOKING_MIN_LEAD_MINUTES, bookingMeetsMinimumLeadTime, normalizeBookingTime24h, type BookingSummary } from '@tinyhouse/contracts';
import { DatePickerField } from '../../../components/ui/forms/DatePickerField';
import { toast } from '../../../lib/toast';
import { useRescheduleBookingMutation } from '../api';

function localDateValue(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function BookingRescheduleDialog({
  booking,
  onClose,
  onSaved,
}: {
  booking: BookingSummary;
  onClose: () => void;
  onSaved: (booking: BookingSummary) => void;
}) {
  const initialTime = normalizeBookingTime24h(booking.appointmentTime) || '';
  const [appointmentDate, setAppointmentDate] = useState(booking.appointmentDate || '');
  const [appointmentTime, setAppointmentTime] = useState(initialTime);
  const timezoneOffset = useMemo(
    () => booking.appointmentTimezoneOffsetMinutes ?? new Date().getTimezoneOffset(),
    [booking.appointmentTimezoneOffsetMinutes],
  );
  const mutation = useRescheduleBookingMutation();
  const [validationMessage, setValidationMessage] = useState('');

  const submit = async () => {
    if (!appointmentDate || !appointmentTime) {
      setValidationMessage('Vui lòng chọn đủ ngày và giờ hẹn mới.');
      return;
    }

    if (!bookingMeetsMinimumLeadTime(
      appointmentDate,
      appointmentTime,
      timezoneOffset,
    )) {
      setValidationMessage(
        `Lịch mới phải cách thời điểm hiện tại ít nhất ${BOOKING_MIN_LEAD_MINUTES} phút.`,
      );
      return;
    }

    setValidationMessage('');
    try {
      const saved = await mutation.mutateAsync({
        id: booking.id,
        schedule: {
          appointmentDate,
          appointmentTime,
          appointmentTimezoneOffsetMinutes: timezoneOffset,
        },
      });
      toast.success('Đã đổi lịch xem. Trạng thái đã quay về “Chờ xác nhận”.');
      onSaved(saved);
      onClose();
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể đổi lịch xem.');
    }
  };

  return <CmsDialog plain title="Đổi lịch xem" subtitle={[booking.customerName || booking.id, [booking.buildingCode, booking.roomNumber].filter(Boolean).join(' · ')].filter(Boolean).join(', ')} maxWidth="sm" busy={mutation.isPending} onClose={onClose}
      footer={<>
        <Button variant="outlined" color="secondary" onClick={onClose} disabled={mutation.isPending}>Hủy</Button>
      <Button
        variant="contained"
        onClick={() => void submit()}
        disabled={mutation.isPending}
      >
        {mutation.isPending ? 'Đang lưu…' : 'Lưu lịch mới'}
      </Button>
      </>}>
      <Stack spacing={2}>
        <DatePickerField
          label="Ngày hẹn mới"
          value={appointmentDate}
          minDate={localDateValue()}
          disabled={mutation.isPending}
          onChange={(value) => {
            setAppointmentDate(value);
            setValidationMessage('');
          }}
        />

        <TextField
          label="Giờ hẹn mới"
          type="time"
          value={appointmentTime}
          disabled={mutation.isPending}
          onChange={(event) => {
            setAppointmentTime(event.target.value);
            setValidationMessage('');
          }}
          slotProps={{
            inputLabel: { shrink: true },
            htmlInput: { step: 300 },
          }}
          sx={{ '& .MuiInputBase-root': { height: 44 } }}
        />

        {validationMessage && <Typography variant="body2" color="error.main">
          {validationMessage}
        </Typography>}

        <Alert severity="info">Lịch sẽ về “Chờ xác nhận” để xác nhận lại với khách. Giờ mới phải cách hiện tại ít nhất {BOOKING_MIN_LEAD_MINUTES} phút.</Alert>
      </Stack>
    </CmsDialog>;
}
