import { useMemo, useState } from 'react';
import {
  Box, Checkbox, FormControlLabel, InputAdornment, LinearProgress, Stack, TextField, Typography,
} from '@mui/material';
import { alpha } from '@mui/material/styles';
import { Search } from 'lucide-react';
import type { Amenity, AmenityCategory, AmenityScope } from '@tinyhouse/contracts';
import { useAmenitiesPageQuery } from '../api';
import { AMENITY_CATEGORY_LABELS, amenitySearchText } from '../amenityPresentation';

const ROOM_CATEGORIES: AmenityCategory[] = [
  'room_furniture',
  'room_electrical',
  'room_other',
  'room_fire_safety',
];

const BUILDING_CATEGORIES: AmenityCategory[] = [
  'building_common',
  'building_security',
  'building_fire_safety',
  'building_other',
];

const normalize = (text: string) => text.normalize('NFD').replace(/\p{Diacritic}/gu, '').replace(/đ/gi, 'd').toLowerCase();

/**
 * Amenity picker laid out like the previous CMS (Feedback 3): numbered groups, every option
 * visible as a checkbox in columns, a selected counter per group and one quick filter on top,
 * instead of four dropdowns that hid the long list.
 */
export function AmenityMultiSelect({
  scope,
  value,
  onChange,
  disabled,
}: {
  scope: AmenityScope;
  value: string[];
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  label?: string;
}) {
  const [filter, setFilter] = useState('');
  const activeQuery = useAmenitiesPageQuery({
    page: 1,
    pageSize: 200,
    scope,
    status: 'active',
    sort: 'sortOrder',
    order: 'asc',
  });

  const activeIds = new Set((activeQuery.data?.items || []).map((amenity) => amenity.id));
  const missingSelectedIds = activeQuery.isSuccess
    ? value.filter((id) => !activeIds.has(id))
    : [];
  const selectedQuery = useAmenitiesPageQuery({
    page: 1,
    pageSize: Math.max(1, Math.min(200, missingSelectedIds.length || 1)),
    scope,
    status: '',
    ids: missingSelectedIds.join(','),
    sort: 'sortOrder',
    order: 'asc',
  }, activeQuery.isSuccess && missingSelectedIds.length > 0);

  const all = useMemo(() => {
    const map = new Map<string, Amenity>();
    for (const amenity of activeQuery.data?.items || []) map.set(amenity.id, amenity);
    for (const amenity of selectedQuery.data?.items || []) map.set(amenity.id, amenity);
    return [...map.values()];
  }, [activeQuery.data?.items, selectedQuery.data?.items]);

  const selectedSet = new Set(value);
  const categories = scope === 'building' ? BUILDING_CATEGORIES : ROOM_CATEGORIES;
  const query = normalize(filter.trim());
  const locked = disabled || activeQuery.isPending;

  const toggle = (id: string, checked: boolean) => {
    onChange(checked ? [...value.filter(item => item !== id), id] : value.filter(item => item !== id));
  };

  return <Box>
    {(activeQuery.isFetching || selectedQuery.isFetching) && (
      <LinearProgress sx={{ mb: 1.25, borderRadius: 999 }} />
    )}

    {activeQuery.isError || selectedQuery.isError ? (
      <Typography variant="body2" color="error">
        Không tải được danh mục tiện ích.
      </Typography>
    ) : <Stack sx={{ gap: 1.5 }}>
      <Stack direction={{ xs: 'column', sm: 'row' }} sx={{ gap: 1.5, alignItems: { sm: 'center' }, justifyContent: 'space-between' }}>
        <TextField value={filter} onChange={event => setFilter(event.target.value)} placeholder="Lọc nhanh tiện ích…" size="small"
          sx={{ width: { xs: '100%', sm: 320 }, '& .MuiOutlinedInput-root': { minHeight: 44 } }}
          slotProps={{ input: { startAdornment: <InputAdornment position="start"><Search size={18} /></InputAdornment> }, htmlInput: { 'aria-label': 'Lọc nhanh tiện ích' } }} />
        <Typography variant="body2" color="text.secondary">Đã chọn {value.length} tiện ích</Typography>
      </Stack>

      {categories.map((category, index) => {
        const options = all.filter((amenity) =>
          amenity.category === category
          && (amenity.status === 'active' || selectedSet.has(amenity.id)),
        );
        const visible = query ? options.filter(amenity => normalize(amenitySearchText(amenity)).includes(query)) : options;
        const selectedCount = options.filter((amenity) => selectedSet.has(amenity.id)).length;
        if (query && !visible.length) return null;

        return <Box key={category} component="fieldset" disabled={locked}
          sx={{ m: 0, p: { xs: 1.5, sm: 2 }, minWidth: 0, border: 1, borderColor: 'divider', borderRadius: 2 }}>
          <Stack component="legend" direction="row" sx={{ px: .75, gap: 1, alignItems: 'center' }}>
            <Typography component="span" sx={{ fontWeight: 700, fontSize: '.9375rem' }}>
              <Box component="span" sx={{ color: 'primary.main', mr: .5 }}>✱ {index + 1}.</Box>{AMENITY_CATEGORY_LABELS[category]}
            </Typography>
            <Typography component="span" variant="caption" sx={{ px: 1, py: .125, borderRadius: 99, bgcolor: theme => alpha(theme.palette.primary.main, .1), color: 'primary.main', fontWeight: 700 }}>
              {selectedCount}/{options.length}
            </Typography>
          </Stack>
          {visible.length === 0 ? <Typography variant="body2" color="text.secondary" sx={{ px: .75 }}>Chưa có tiện ích trong nhóm này.</Typography>
            : <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'repeat(2, minmax(0, 1fr))', md: 'repeat(3, minmax(0, 1fr))', lg: 'repeat(4, minmax(0, 1fr))' }, columnGap: 1, rowGap: .25 }}>
              {visible.map(amenity => {
                const checked = selectedSet.has(amenity.id);
                return <FormControlLabel key={amenity.id} disabled={locked}
                  control={<Checkbox size="small" checked={checked} onChange={event => toggle(amenity.id, event.target.checked)} />}
                  label={<Box component="span" sx={{ display: 'block', minWidth: 0 }}>
                    <Typography component="span" variant="body2" sx={{ fontWeight: checked ? 600 : 400 }}>{amenity.name}</Typography>
                    {amenity.status === 'archived' && <Typography component="span" variant="caption" color="text.secondary" sx={{ display: 'block' }}>Đã lưu trữ</Typography>}
                  </Box>}
                  sx={{ m: 0, minWidth: 0, minHeight: 40, pr: 1, borderRadius: 1.5, bgcolor: checked ? theme => alpha(theme.palette.primary.main, .06) : 'transparent',
                    '& .MuiFormControlLabel-label': { minWidth: 0, overflowWrap: 'anywhere' } }} />;
              })}
            </Box>}
        </Box>;
      })}
      {query && categories.every(category => !all.some(amenity => amenity.category === category && normalize(amenitySearchText(amenity)).includes(query))) &&
        <Typography variant="body2" color="text.secondary">Không tìm thấy tiện ích phù hợp.</Typography>}
    </Stack>}
  </Box>;
}
