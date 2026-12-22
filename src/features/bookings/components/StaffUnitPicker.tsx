import { useState } from 'react';
import { Autocomplete, Box, TextField, Typography } from '@mui/material';
import type { StaffUnitOption } from '@tinyhouse/contracts';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { useStaffUnitOptionsQuery } from '../api';

const STATUS_LABELS: Record<StaffUnitOption['status'], string> = {
  available: 'Đang trống', occupied: 'Đang thuê', maintenance: 'Bảo trì',
};

export function staffUnitLabel(unit: StaffUnitOption) {
  return `${unit.buildingCode} · ${unit.code}`;
}

/** One search box for building + unit, so staff never walk through three dependent selects. */
export function StaffUnitPicker({ value, onChange, label = 'Căn', availableOnly = false, disabled = false, excludeId }: {
  value: StaffUnitOption | null;
  onChange: (unit: StaffUnitOption | null) => void;
  label?: string;
  availableOnly?: boolean;
  disabled?: boolean;
  excludeId?: string;
}) {
  const [search, setSearch] = useState('');
  const query = useStaffUnitOptionsQuery({ search: useDebouncedValue(search, 250), available: availableOnly ? 'true' : '' }, !disabled);
  const options = (query.data || []).filter((unit) => unit.id !== excludeId);
  return <Autocomplete
    options={value && !options.some((unit) => unit.id === value.id) ? [value, ...options] : options}
    value={value}
    loading={query.isFetching}
    disabled={disabled}
    filterOptions={(items) => items}
    onChange={(_, unit) => onChange(unit)}
    onInputChange={(_, text, reason) => { if (reason !== 'reset') setSearch(text); }}
    getOptionLabel={staffUnitLabel}
    isOptionEqualToValue={(option, selected) => option.id === selected.id}
    loadingText="Đang tìm…"
    noOptionsText={query.isError ? 'Chưa tải được danh sách căn' : query.isFetching ? 'Đang tìm…' : 'Không có căn phù hợp'}
    renderOption={({ key, ...props }, unit) => <Box component="li" key={key} {...props}>
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 700 }}>{staffUnitLabel(unit)}</Typography>
        <Typography variant="caption" color="text.secondary">
          {unit.roomTypeName} · {unit.price.toLocaleString('vi-VN')} đ · {STATUS_LABELS[unit.status]}
        </Typography>
      </Box>
    </Box>}
    renderInput={(params) => <TextField {...params} label={label} placeholder="Gõ mã tòa, địa chỉ hoặc số căn, ví dụ DT0001 302"
      helperText={value ? `${value.buildingName} · ${value.roomTypeName} · ${value.price.toLocaleString('vi-VN')} đ/tháng · ${STATUS_LABELS[value.status]}` : undefined} />}
  />;
}
