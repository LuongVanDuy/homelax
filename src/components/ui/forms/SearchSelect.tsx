import { Autocomplete, Avatar, Box, TextField, Typography, type SxProps, type Theme } from '@mui/material';

export type SearchSelectOption = { id: string; label: string; hint?: string; group?: string };

function searchable(value: string) {
  return value.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();
}

/** Every typed word must appear somewhere, without needing Vietnamese accents. */
export function filterSearchOptions<T extends SearchSelectOption>(options: readonly T[], input: string) {
  const words = searchable(input).split(/\s+/).filter(Boolean);
  if (!words.length) return [...options];
  return options.filter((option) => {
    const text = searchable([option.label, option.hint, option.group].filter(Boolean).join(' '));
    return words.every((word) => text.includes(word));
  });
}

type Person = { id: string; name: string; email?: string; roleName?: string };
/** People grouped by role; clearing the field means nobody is chosen. */
export function peopleOptions(people: readonly Person[] | undefined): SearchSelectOption[] {
  return (people || []).map((person) => ({
    id: person.id, label: person.name || person.email || person.id, hint: person.name ? person.email : undefined, group: person.roleName,
  }));
}

/** Searchable replacement for a plain select whenever the list grows with the data. */
export function SearchSelect({ label, options, value, onChange, placeholder = 'Gõ để tìm', emptyText = 'Không tìm thấy', people = false, currentLabel, loading, disabled, required, error, helperText, disableClearable = false, shrinkLabel = false, sx }: {
  label: string;
  options: readonly SearchSelectOption[];
  value: string;
  onChange: (id: string) => void;
  placeholder?: string;
  emptyText?: string;
  people?: boolean;
  /** Name to show when the saved value is no longer among the options. */
  currentLabel?: string;
  loading?: boolean;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  helperText?: string;
  disableClearable?: boolean;
  /** Keeps the label above the field so an empty value shows the placeholder, as in filters and table rows. */
  shrinkLabel?: boolean;
  sx?: SxProps<Theme>;
}) {
  const known = options.find((option) => option.id === value);
  const selected = known || (value ? { id: value, label: currentLabel || value } : null);
  const all: SearchSelectOption[] = selected && !known ? [selected, ...options] : [...options];
  // MUI needs options of one group to be adjacent.
  const groups = [...new Set(all.map((option) => option.group || ''))];
  const sorted = all.sort((a, b) => groups.indexOf(a.group || '') - groups.indexOf(b.group || ''));
  return <Autocomplete
    fullWidth
    options={sorted}
    value={selected}
    loading={loading}
    disabled={disabled}
    disableClearable={disableClearable as false}
    onChange={(_, option) => onChange(option?.id || '')}
    filterOptions={(items, state) => filterSearchOptions(items, state.inputValue === selected?.label ? '' : state.inputValue)}
    groupBy={groups.length > 1 ? (option) => option.group || 'Khác' : undefined}
    getOptionLabel={(option) => option.label}
    getOptionKey={(option) => option.id}
    isOptionEqualToValue={(option, current) => option.id === current.id}
    noOptionsText={emptyText}
    loadingText="Đang tải…"
    slotProps={{ listbox: { sx: { maxHeight: 320 } } }}
    sx={sx}
    renderOption={({ key, ...props }, option) => <Box component="li" key={key} {...props} sx={{ gap: 1.25, minHeight: 44 }}>
      {people && <Avatar aria-hidden="true" sx={{ width: 30, height: 30, fontSize: 12, fontWeight: 700, bgcolor: 'action.selected', color: 'text.primary' }}>
        {option.label.trim().charAt(0).toUpperCase()}
      </Avatar>}
      <Box sx={{ minWidth: 0 }}>
        <Typography variant="body2" sx={{ fontWeight: 600 }}>{option.label}</Typography>
        {option.hint && <Typography variant="caption" color="text.secondary" noWrap sx={{ display: 'block' }}>{option.hint}</Typography>}
      </Box>
    </Box>}
    renderInput={(params) => <TextField {...params} label={label} placeholder={selected ? undefined : placeholder} required={required} error={error} helperText={helperText}
      {...(shrinkLabel && { slotProps: { ...params.slotProps, inputLabel: { ...params.slotProps.inputLabel, shrink: true } } })} />}
  />;
}
