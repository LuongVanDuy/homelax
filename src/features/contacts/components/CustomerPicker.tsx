import { useState } from 'react';
import { Alert, Box, Button, ButtonBase, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import { UserPlus } from 'lucide-react';
import type { CustomerSummary, WalkInCustomer } from '@tinyhouse/contracts';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useContactQuery, useContactsPageQuery } from '../api';

export type CustomerChoice = { customerId: string } | { newCustomer: WalkInCustomer } | null;

/** Find by phone or name; when nobody matches, the same field becomes a two-line new customer form. */
export function CustomerPicker({ initialCustomerId, onChange, disabled = false }: {
  initialCustomerId?: string;
  onChange: (choice: CustomerChoice) => void;
  disabled?: boolean;
}) {
  const [search, setSearch] = useState('');
  const [picked, setPicked] = useState<CustomerSummary | null>(null);
  const [draft, setDraft] = useState<WalkInCustomer | null>(null);
  const debounced = useDebouncedValue(search.trim(), 300);
  const initial = useContactQuery('customers', initialCustomerId || null);
  const searching = !picked && !draft && !initialCustomerId && debounced.length >= 2;
  const results = useContactsPageQuery('customers', {
    page: 1, pageSize: 6, search: debounced, archived: 'active', sort: 'name', order: 'asc',
  }, searching);
  const matches = searching ? (results.data?.items || []) as CustomerSummary[] : [];
  const selected = picked || (initialCustomerId ? initial.data as CustomerSummary | undefined : undefined);

  const updateDraft = (next: WalkInCustomer) => {
    setDraft(next);
    onChange(next.name.trim() && next.phone.replace(/\D/g, '').length >= 8 ? { newCustomer: next } : null);
  };
  const reset = () => { setPicked(null); setDraft(null); onChange(null); };

  if (initialCustomerId && initial.isError) return <Alert severity="error" action={<Button color="inherit" onClick={() => void initial.refetch()}>Thử lại</Button>}>
    Không mở được hồ sơ khách hàng.
  </Alert>;

  if (selected) return <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between', gap: 1, p: 1.5, border: 1, borderColor: 'divider', borderRadius: 2 }}>
    <Box sx={{ minWidth: 0 }}>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>{selected.name}</Typography>
      <Typography variant="caption" color="text.secondary">
        {selected.phone || selected.email || '-'} · {selected.bookingIds.length} lịch xem · {selected.dealIds.length} giao dịch
      </Typography>
    </Box>
    {!initialCustomerId && <Button onClick={reset} disabled={disabled}>Đổi khách</Button>}
  </Stack>;

  if (draft) return <Stack spacing={1.5} sx={{ p: 1.5, border: 1, borderColor: 'divider', borderRadius: 2 }}>
    <Stack direction="row" sx={{ alignItems: 'center', justifyContent: 'space-between' }}>
      <Typography variant="body2" sx={{ fontWeight: 700 }}>Khách mới</Typography>
      <Button onClick={reset} disabled={disabled}>Tìm khách cũ</Button>
    </Stack>
    <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
      <TextField label="Tên khách" required autoFocus value={draft.name} disabled={disabled}
        onChange={(event) => updateDraft({ ...draft, name: event.target.value })} />
      <TextField label="Số điện thoại" type="tel" required value={draft.phone} disabled={disabled}
        onChange={(event) => updateDraft({ ...draft, phone: event.target.value })} />
    </Box>
  </Stack>;

  const digits = search.replace(/\D/g, '');
  const looksLikePhone = digits.length >= 6 && /^[+\d\s().-]+$/.test(search.trim());
  return <Box>
    <TextField fullWidth autoFocus label="Khách hàng" placeholder="Nhập số điện thoại hoặc tên khách" value={search}
      disabled={disabled || Boolean(initialCustomerId)} onChange={(event) => setSearch(event.target.value)}
      slotProps={{ input: { endAdornment: searching && results.isFetching ? <CircularProgress size={18} /> : undefined } }} />
    {searching && <Stack sx={{ mt: 1, border: 1, borderColor: 'divider', borderRadius: 2, overflow: 'hidden' }}>
      {results.isError && <Alert severity="warning" action={<Button color="inherit" onClick={() => void results.refetch()}>Thử lại</Button>}>Chưa tìm được khách hàng.</Alert>}
      {matches.map((customer) => <ButtonBase key={customer.id} onClick={() => { setPicked(customer); onChange({ customerId: customer.id }); }}
        sx={{ display: 'block', textAlign: 'left', px: 1.5, py: 1, minHeight: 48, borderBottom: 1, borderColor: 'divider', '&:hover, &:focus-visible': { bgcolor: 'action.hover' } }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>{customer.name}</Typography>
        <Typography variant="caption" color="text.secondary">{customer.phone || customer.email || '-'}</Typography>
      </ButtonBase>)}
      {!results.isFetching && !results.isError && <Button startIcon={<UserPlus size={18} />} sx={{ justifyContent: 'flex-start', borderRadius: 0 }}
        onClick={() => updateDraft(looksLikePhone ? { name: '', phone: search.trim() } : { name: search.trim(), phone: '' })}>
        {matches.length ? 'Không phải các khách trên, thêm khách mới' : 'Chưa có khách này, thêm khách mới'}
      </Button>}
    </Stack>}
  </Box>;
}
