import { useEffect, useState } from 'react';
import type { StaffUnitOption } from '@tinyhouse/contracts';
import { Alert, Autocomplete, Box, Button, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import { CmsDialog } from '../../../components/cms';
import { peopleOptions, SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { updateAutocompleteSearch, useStableAutocompleteOptions } from '../../../hooks/useStableAutocompleteOptions';
import { toast } from '../../../lib/toast';
import { useBookingQuery, useBookingsPageQuery, useStaffUnitOptionsQuery } from '../../bookings/api';
import { StaffUnitPicker } from '../../bookings/components/StaffUnitPicker';
import { CustomerPicker, type CustomerChoice } from '../../contacts/components/CustomerPicker';
import { useCreateDealDirectMutation, useCreateDealFromBookingMutation, useDealAssigneesQuery } from '../api';
import { formatDealMoney } from '../dealPresentation';

type DealCreateMode = 'booking' | 'direct';

export function DealCreateDialog({ canCreateDirect, initialBookingId, initialCustomerId, onClose, onCreated }: {
  canCreateDirect: boolean;
  initialBookingId?: string;
  initialCustomerId?: string;
  onClose: () => void;
  onCreated: (id: string) => void;
}) {
  const [mode, setMode] = useState<DealCreateMode>(initialCustomerId && canCreateDirect ? 'direct' : 'booking');
  const [bookingSearch, setBookingSearch] = useState('');
  const [bookingId, setBookingId] = useState(initialBookingId || '');
  const [customer, setCustomer] = useState<CustomerChoice>(initialCustomerId ? { customerId: initialCustomerId } : null);
  const [unit, setUnit] = useState<StaffUnitOption | null>(null);
  const [finalPrice, setFinalPrice] = useState('');
  const [contractMonths, setContractMonths] = useState('');
  const [assignedUserId, setAssignedUserId] = useState('');
  const [notes, setNotes] = useState('');

  const bookingsQuery = useBookingsPageQuery({
    page: 1, pageSize: 100, search: useDebouncedValue(bookingSearch, 300), sort: 'createdAt', order: 'desc',
  }, mode === 'booking' && !initialBookingId);
  const linkedBooking = useBookingQuery(initialBookingId || '', Boolean(initialBookingId));
  const bookingAutocomplete = useStableAutocompleteOptions(
    (bookingsQuery.data?.items || []).filter((item) => Boolean(item.customerId) && !item.dealId
      && ['Đã xem phòng', 'Đã cọc', 'Đã chốt'].includes(item.status)),
    bookingId ? [bookingId] : [],
    (item) => item.id,
  );
  const selectedBooking = initialBookingId
    ? linkedBooking.data || null
    : bookingAutocomplete.options.find((item) => item.id === bookingId) || null;
  const viewedUnitId = mode === 'booking' ? selectedBooking?.roomUnitId || '' : '';
  const viewedUnit = useStaffUnitOptionsQuery({ id: viewedUnitId, available: 'true' }, Boolean(viewedUnitId));
  const viewed = viewedUnitId ? (viewedUnit.data || []).find((item) => item.id === viewedUnitId) : undefined;

  const chooseUnit = (next: StaffUnitOption | null) => {
    setUnit(next);
    if (next?.price) setFinalPrice(String(next.price));
  };
  // The viewed unit is almost always the rented one; staff can still pick another.
  useEffect(() => {
    if (!viewed) return;
    setUnit(viewed);
    if (viewed.price) setFinalPrice(String(viewed.price));
  }, [viewed]);

  const assigneesQuery = useDealAssigneesQuery(mode === 'direct');
  const fromBooking = useCreateDealFromBookingMutation();
  const direct = useCreateDealDirectMutation();
  const busy = fromBooking.isPending || direct.isPending;
  const price = Number(finalPrice);
  const months = contractMonths.trim() ? Number(contractMonths) : null;
  const ready = Boolean(unit && finalPrice.trim() && Number.isFinite(price) && price >= 0
    && (months === null || (Number.isInteger(months) && months > 0))
    && (mode === 'booking' ? selectedBooking : customer));

  const submit = async () => {
    if (!ready || !unit) return;
    try {
      const terms = { roomUnitId: unit.id, finalPrice: price, contractMonths: months, notes };
      const result = mode === 'booking'
        ? await fromBooking.mutateAsync({ bookingId: selectedBooking!.id, ...terms })
        : await direct.mutateAsync({ ...customer!, ...terms, assignedUserId: assignedUserId || null });
      toast.success('Đã tạo giao dịch thuê.');
      onCreated(result.id);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : 'Không thể tạo giao dịch thuê.');
    }
  };

  return <CmsDialog plain title="Tạo giao dịch thuê" maxWidth="sm" busy={busy} onClose={onClose}
      footer={<>
        <Button variant="outlined" color="secondary" onClick={onClose} disabled={busy}>Hủy</Button>
      <Button variant="contained" onClick={() => void submit()} disabled={busy || !ready}>{busy ? 'Đang tạo…' : 'Tạo giao dịch'}</Button>
      </>}>
      <Stack spacing={2.25}>
        {canCreateDirect && !initialBookingId && !initialCustomerId && <ToggleButtonGroup exclusive fullWidth value={mode} disabled={busy}
          onChange={(_, value: DealCreateMode | null) => { if (value) { setMode(value); setUnit(null); setFinalPrice(''); setBookingId(''); setCustomer(null); } }}
          sx={{ '& .MuiToggleButton-root': { textTransform: 'none', minHeight: 44 } }}>
          <ToggleButton value="booking">Khách đã xem phòng</ToggleButton>
          <ToggleButton value="direct">Khách thuê luôn</ToggleButton>
        </ToggleButtonGroup>}

        {mode === 'booking' ? <>
          {(bookingsQuery.isError || linkedBooking.isError) && <Alert severity="warning"
            action={<Button color="inherit" onClick={() => void (initialBookingId ? linkedBooking : bookingsQuery).refetch()}>Thử lại</Button>}>
            Chưa tải được lịch xem.
          </Alert>}
          {!initialBookingId && <Autocomplete
            options={bookingAutocomplete.options}
            value={selectedBooking}
            loading={bookingsQuery.isFetching}
            disabled={busy}
            onChange={(_, item) => { bookingAutocomplete.rememberOption(item); setBookingId(item?.id || ''); setUnit(null); }}
            onInputChange={(_, value, reason) => updateAutocompleteSearch(setBookingSearch, value, reason)}
            getOptionLabel={(item) => `${item.customerName} · ${item.phone} · ${item.buildingCode} ${item.roomNumber}`}
            getOptionKey={(item) => item.id}
            isOptionEqualToValue={(option, value) => option.id === value.id}
            noOptionsText={bookingsQuery.isFetching ? 'Đang tìm…' : 'Chưa có khách nào đã xem phòng'}
            renderInput={(params) => <TextField {...params} label="Khách đã xem phòng" placeholder="Tìm tên hoặc số điện thoại" />}
          />}
          {selectedBooking && <Box sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 2 }}>
            <Typography variant="body2" sx={{ fontWeight: 700 }}>{selectedBooking.customerName} · {selectedBooking.phone}</Typography>
            <Typography variant="caption" color="text.secondary">
              Đã xem {[selectedBooking.buildingCode, selectedBooking.roomNumber].filter(Boolean).join(' · ')} · Phụ trách: {selectedBooking.assignedUserName || 'chưa phân công'}
            </Typography>
          </Box>}
          {viewedUnitId && viewedUnit.isSuccess && !viewed && <Alert severity="info">Căn khách đã xem hiện không còn trống. Chọn căn khác.</Alert>}
        </> : <>
          <CustomerPicker initialCustomerId={initialCustomerId} onChange={setCustomer} disabled={busy} />
          <SearchSelect label="Người phụ trách" people placeholder="Gõ tên để tìm, để trống nếu phân công sau" options={peopleOptions(assigneesQuery.data)}
          loading={assigneesQuery.isFetching} value={assignedUserId} onChange={setAssignedUserId} disabled={busy} />
        </>}

        <StaffUnitPicker label="Căn khách thuê" value={unit} onChange={chooseUnit} availableOnly disabled={busy} />
        <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))' } }}>
          <TextField label="Giá thuê / tháng" type="number" value={finalPrice} disabled={busy}
            onChange={(event) => setFinalPrice(event.target.value)} slotProps={{ htmlInput: { min: 0, step: 100000 } }}
            helperText={finalPrice && Number.isFinite(price) ? formatDealMoney(price) : ' '} />
          <TextField label="Thời hạn (tháng)" type="number" value={contractMonths} disabled={busy}
            onChange={(event) => setContractMonths(event.target.value)} slotProps={{ htmlInput: { min: 1, step: 1 } }}
            helperText="Có thể điền sau." />
        </Box>
        <TextField label="Ghi chú (không bắt buộc)" multiline minRows={2} value={notes} disabled={busy} onChange={(event) => setNotes(event.target.value)} />
      </Stack>
    </CmsDialog>;
}
