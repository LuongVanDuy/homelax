import { CmsPageHeader, CmsActionBar, CmsPanel } from '../../../components/cms';
import { Alert, Autocomplete, Box, Button, Stack, TextField, Typography } from '@mui/material';
import { ArrowLeft, Save } from 'lucide-react';
import { inventorySlugSchema, media360ListSchema, roomTypeWriteSchema, roomUnitWriteSchema, type RoomType } from '@tinyhouse/contracts';
import { useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { routeHref } from '../../../app/router/routePaths';
import { Controller, useForm, z, zodResolver } from '../../../app/forms';
import { AdvancedFields } from '../../../components/ui/forms/AdvancedFields';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { toast } from '../../../lib/toast';
import { useDebouncedValue } from '../../../hooks/useDebouncedValue';
import { updateAutocompleteSearch, useStableAutocompleteOptions } from '../../../hooks/useStableAutocompleteOptions';
import { AmenityMultiSelect } from '../../amenities/components/AmenityMultiSelect';
import { Media360Field } from '../../inventory/components/Media360Field';
import { useBuildingQuery, useBuildingsPageQuery } from '../../buildings/api';
import { useRoomQuery, useSaveRoomMutation, useSaveRoomUnitsMutation } from '../api';
import { roomErrorMessage } from '../roomPresentation';
import { RoomDescriptionEditor } from '../components/RoomDescriptionEditor';
import { normalizeRoomDescription } from '../roomDescription';
import { RoomImageGalleryField } from '../components/RoomImageGalleryField';
import { RoomUnitsEditor, type UnitDraft } from '../components/RoomUnitsEditor';
import { useRoomTypeCatalogPageQuery } from '../../room-types/api';
import { ROOM_AUDIENCES, roomAudienceGroupsSchema } from '@tinyhouse/contracts';

function SectionCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return <CmsPanel title={title}><Box sx={{ pt: title ? 0.75 : 0 }}>{children}</Box></CmsPanel>;
}

const formSchema = z.object({
  slug: inventorySlugSchema,
  buildingId: z.string().min(1, 'Vui lòng chọn tòa nhà.'),
  buildingCode: z.string(),
  roomTypeCatalogId: z.string().min(1, 'Vui lòng chọn kiểu phòng.'),
  price: z.number().finite().nonnegative('Giá không được âm.'),
  area: z.number().finite().positive('Diện tích phải lớn hơn 0.'),
  maxOccupants: z.number().int().positive('Số người phải lớn hơn 0.'),
  coverImage: z.string(),
  images: z.array(z.string()).max(25),
  media360: media360ListSchema,
  description: z.string().max(10000),
  amenityIds: z.array(z.string()),
  audienceGroups: roomAudienceGroupsSchema,
});

type FormValues = z.infer<typeof formSchema>;

function toDrafts(room?: RoomType): UnitDraft[] {
  return (room?.roomUnits || []).map((unit) => ({
    localId: unit.id,
    persistedId: unit.id,
    code: unit.code,
    status: unit.status,
    availableFrom: unit.availableFrom,
  }));
}

function RoomEditorForm({ room }: { room?: RoomType }) {
  const navigate = useNavigate();
  const saveRoom = useSaveRoomMutation();
  const saveUnits = useSaveRoomUnitsMutation();
  const [params] = useSearchParams();
  const presetBuildingId = room ? '' : params.get('building') || '';
  const [addAnother, setAddAnother] = useState(false);
  const editing = Boolean(room);
  const [units, setUnits] = useState<UnitDraft[]>(() => toDrafts(room));
  const [buildingSearch, setBuildingSearch] = useState('');
  const debouncedBuildingSearch = useDebouncedValue(buildingSearch, 300);
  const buildingsQuery = useBuildingsPageQuery({
    scope: 'cms',
    page: 1,
    pageSize: 30,
    search: debouncedBuildingSearch,
    status: 'active',
    sort: 'name',
    order: 'asc',
  });
  const currentBuildingQuery = useBuildingQuery(room?.buildingId || presetBuildingId || undefined, 'cms');
  const activeCatalogQuery = useRoomTypeCatalogPageQuery({
    page: 1, pageSize: 500, status: 'active', sort: 'sortOrder', order: 'asc',
  });
  const currentCatalogQuery = useRoomTypeCatalogPageQuery({
    page: 1, pageSize: 20, ids: room?.roomTypeCatalogId || '', status: '', sort: 'sortOrder', order: 'asc',
  }, Boolean(room?.roomTypeCatalogId));

  const {
    register,
    control,
    handleSubmit,
    setValue,
    getValues,
    reset,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      slug: room?.slug || '',
      buildingId: room?.buildingId || presetBuildingId,
      buildingCode: room?.buildingCode || '',
      roomTypeCatalogId: room?.roomTypeCatalogId || '',
      price: room?.price || 0,
      area: room?.area || 25,
      maxOccupants: room?.maxOccupants || 2,
      coverImage: room?.coverImage || '',
      images: room?.images || [],
      media360: room?.media360 || [],
      description: room?.description || '',
      amenityIds: room?.amenityIds || [],
      audienceGroups: room?.audienceGroups || [],
    },
  });

  const images = watch('images') || [];
  const media360 = watch('media360') || [];
  const slug = watch('slug') || '';
  const selectedBuildingId = watch('buildingId') || '';
  const busy =
    isSubmitting ||
    saveRoom.isPending ||
    saveUnits.isPending;

  const buildings = useMemo(() => {
    const pageItems = buildingsQuery.data?.items || [];
    const current = currentBuildingQuery.data;
    return current && !pageItems.some((building) => building.id === current.id)
      ? [current, ...pageItems]
      : pageItems;
  }, [buildingsQuery.data?.items, currentBuildingQuery.data]);
  const buildingAutocomplete = useStableAutocompleteOptions(
    buildings,
    selectedBuildingId ? [selectedBuildingId] : [],
    (building) => building.id,
  );
  const buildingOptions = buildingAutocomplete.options;
  const selectedBuilding = buildingOptions.find((building) => building.id === selectedBuildingId);
  const canChangeBuilding = !editing || Number(room?.totalUnits || 0) === 0;
  const selectedCatalogId = watch('roomTypeCatalogId') || '';
  const catalogOptions = useMemo(() => {
    const active = activeCatalogQuery.data?.items || [];
    const current = currentCatalogQuery.data?.items?.[0];
    return current && !active.some(item => item.id === current.id) ? [current, ...active] : active;
  }, [activeCatalogQuery.data?.items, currentCatalogQuery.data?.items]);

  const backTo = `/cms/rooms${selectedBuilding ? `?building=${encodeURIComponent(selectedBuilding.code)}` : ''}`;
  const cancel = () => navigate(room || presetBuildingId ? backTo : '/cms/rooms');

  const submit = handleSubmit(async (values) => {
    let savedRoomTypeId = room?.id || '';
    try {
      const parsedUnits = units.map((unit) => ({
        localId: unit.localId,
        persistedId: unit.persistedId,
        data: roomUnitWriteSchema.parse({
          code: unit.code,
          status: unit.status,
          availableFrom: unit.availableFrom || null,
        }),
      }));

      const payload = roomTypeWriteSchema.parse({
        ...values,
        buildingId: selectedBuildingId,
        buildingCode: selectedBuilding?.code || values.buildingCode || '',
        coverImage: images[0] || '',
        images,
        media360,
        description: normalizeRoomDescription(values.description),
      });

      const saved = await saveRoom.mutateAsync({
        id: room?.id,
        data: payload,
      });
      savedRoomTypeId = saved.id;

      if (room?.lifecycleStatus !== 'archived') {
        const originals = new Map((room?.roomUnits || []).map((unit) => [unit.id, unit]));
        const kept = new Set(parsedUnits.flatMap((unit) => unit.persistedId ? [unit.persistedId] : []));
        const batch = {
          removeIds: [...originals.keys()].filter((id) => !kept.has(id)),
          save: parsedUnits.filter(({ persistedId, data }) => {
            const before = persistedId ? originals.get(persistedId) : undefined;
            return !before || before.code !== data.code || before.status !== data.status
              || (before.availableFrom || null) !== (data.availableFrom || null);
          }).map(({ persistedId, data }) => ({ ...data, id: persistedId })),
        };
        if (batch.save.length || batch.removeIds.length) await saveUnits.mutateAsync({ roomTypeId: saved.id, batch });
      }

      toast.success(editing ? 'Đã cập nhật phòng.' : 'Đã tạo phòng.');
      if (addAnother) {
        reset({ ...getValues(), slug: '', coverImage: '', images: [], media360: [], description: '' });
        setUnits([]);
        setAddAnother(false);
        window.scrollTo({ top: 0 });
        return;
      }
      navigate(backTo);
    } catch (error) {
      if (!editing && savedRoomTypeId) {
        navigate(`/cms/rooms/${encodeURIComponent(savedRoomTypeId)}/edit`, { replace: true });
      }
      toast.error(roomErrorMessage(error));
    }
  });

  return <Box component="form" onSubmit={submit} sx={{ '& .MuiInputBase-root': { minHeight: 44 } }}>
    <Stack spacing={2}>
      <CmsPageHeader title={editing ? 'Chỉnh sửa phòng' : 'Thêm phòng'} description={editing ? `${room?.type} · ${room?.buildingCode}` : 'Nhập thông tin phòng và các mã căn.'}
        navigation={<Button size="small" color="secondary" startIcon={<ArrowLeft size={17} />} onClick={cancel} disabled={busy} sx={{ ml: -1 }}>Danh sách phòng</Button>} />

      {room?.lifecycleStatus === 'archived' && <Alert severity="warning">
        Phòng đang lưu trữ. Có thể sửa thông tin phòng, nhưng hãy khôi phục trước khi thay đổi danh sách căn.
      </Alert>}

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', lg: '5fr 7fr' } }}>
        <SectionCard title="Thông tin phòng">
          <Stack spacing={1.5}>
            <Controller name="buildingId" control={control} render={({ field }) => <Autocomplete
              options={buildingOptions}
              value={buildingOptions.find((building) => building.id === field.value) || null}
              onChange={(_, building) => {
                buildingAutocomplete.rememberOption(building);
                field.onChange(building?.id || '');
                setValue('buildingCode', building?.code || '', { shouldDirty: true });
              }}
              onInputChange={(_, value, reason) => {
                updateAutocompleteSearch(setBuildingSearch, value, reason);
              }}
              onBlur={field.onBlur}
              loading={buildingsQuery.isFetching}
              disabled={busy || !canChangeBuilding || buildingsQuery.isPending}
              getOptionLabel={(building) => `${building.code} · ${building.name}`}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              noOptionsText="Không tìm thấy tòa nhà"
              renderInput={(params) => <TextField
                {...params}
                label="Tòa nhà"
                required
                error={Boolean(errors.buildingId)}
                helperText={!canChangeBuilding ? 'Phòng đã có căn nên không đổi được tòa.' : errors.buildingId?.message}
              />}
            />} />
            <Controller name="roomTypeCatalogId" control={control} render={({ field }) => <Autocomplete
              options={catalogOptions}
              value={catalogOptions.find(item => item.id === field.value) || null}
              onChange={(_, item) => field.onChange(item?.id || '')}
              onBlur={field.onBlur}
              loading={activeCatalogQuery.isFetching || currentCatalogQuery.isFetching}
              disabled={busy || activeCatalogQuery.isPending}
              getOptionLabel={item => item.name}
              isOptionEqualToValue={(option, value) => option.id === value.id}
              getOptionDisabled={item => item.status === 'archived' && item.id !== selectedCatalogId}
              noOptionsText="Chưa có kiểu phòng đang dùng"
              renderOption={(props, item) => {
                const { key, ...rest } = props;
                return <li key={key} {...rest}>
                  <Stack direction="row" sx={{ width: '100%', justifyContent: 'space-between', gap: 1 }}>
                    <span>{item.name}</span>
                    {item.status === 'archived' && <Typography component="span" variant="caption" color="text.secondary">Đã lưu trữ</Typography>}
                  </Stack>
                </li>;
              }}
              renderInput={params => <TextField {...params} label="Kiểu phòng" required
                error={Boolean(errors.roomTypeCatalogId)}
                helperText={room?.roomTypeCatalogStatus === 'archived'
                  ? 'Kiểu phòng này đã lưu trữ. Có thể giữ nguyên hoặc chọn kiểu khác.'
                  : errors.roomTypeCatalogId?.message } />}
            />} />
            <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: '1fr 1fr' }}>
              <TextField
                {...register('area', { valueAsNumber: true })}
                type="number"
                label="Diện tích (m²)"
                disabled={busy}
                error={Boolean(errors.area)}
                helperText={errors.area?.message}
                slotProps={{ htmlInput: { min: 1, step: 0.1 } }}
              />
              <TextField
                {...register('maxOccupants', { valueAsNumber: true })}
                type="number"
                label="Tối đa người"
                disabled={busy}
                error={Boolean(errors.maxOccupants)}
                helperText={errors.maxOccupants?.message}
                slotProps={{ htmlInput: { min: 1, step: 1 } }}
              />
            </Box>
            <TextField
              {...register('price', { valueAsNumber: true })}
              type="number"
              label="Giá niêm yết / tháng"
              disabled={busy}
              error={Boolean(errors.price)}
              helperText={errors.price?.message}
              slotProps={{ htmlInput: { min: 0, step: 100000 } }}
            />
            <TextField {...register('slug')} label="Đường dẫn trên website (URL)" placeholder="vi-du-phong-studio" fullWidth disabled={busy}
              error={Boolean(errors.slug)} helperText={errors.slug?.message || <>
                Để trống thì hệ thống tự đặt.
                {(slug || room) && <Box component="span" sx={{ display: 'block', overflowWrap: 'anywhere' }}>
                  Link trang: {`homelax.vn${routeHref.room(slug || room?.id || '')}`}
                </Box>}
              </>} />
            <Controller name="audienceGroups" control={control} render={({ field }) => <Autocomplete multiple
              options={ROOM_AUDIENCES.map(item => item.value)} value={field.value} disabled={busy}
              getOptionLabel={value => ROOM_AUDIENCES.find(item => item.value === value)?.label || value}
              onChange={(_, value) => field.onChange(value)} onBlur={field.onBlur}
              renderInput={params => <TextField {...params} inputRef={field.ref} label="Nhóm khách phù hợp"
                error={Boolean(errors.audienceGroups)} helperText={errors.audienceGroups?.message || 'Chọn nhóm phù hợp với phòng này. Có thể chọn nhiều nhóm.'} />} />}
            />
          </Stack>
        </SectionCard>

        <SectionCard>
          <RoomUnitsEditor
            units={units}
            disabled={busy}
            readOnly={room?.lifecycleStatus === 'archived'}
            onChange={setUnits}
          />
        </SectionCard>
      </Box>

      <SectionCard title="Nội dung & hình ảnh">
        <Stack spacing={1.5}>
          <Controller
            name="description"
            control={control}
            render={({ field }) => <RoomDescriptionEditor
              value={field.value || ''}
              onChange={field.onChange}
              onBlur={field.onBlur}
              disabled={busy}
              error={errors.description?.message}
            />}
          />
          <RoomImageGalleryField
            images={images}
            disabled={busy}
            onChange={(nextImages) => {
              setValue('images', nextImages, { shouldDirty: true, shouldValidate: true });
              setValue('coverImage', nextImages[0] || '', { shouldDirty: true });
            }}
          />
        </Stack>
      </SectionCard>

      <SectionCard title="Tiện ích phòng">
        <Controller name="amenityIds" control={control} render={({ field }) => <AmenityMultiSelect
          scope="room"
          value={field.value || []}
          onChange={field.onChange}
          disabled={busy}
          label="Tiện ích của phòng"
        />} />
      </SectionCard>

      <AdvancedFields title="Thiết lập thêm" description="Ảnh hoặc tour 360°. Có thể bỏ qua.">
        <Media360Field
          label="Ảnh hoặc tour 360°"
          value={media360}
          disabled={busy}
          onChange={(nextMedia) => setValue('media360', nextMedia, { shouldDirty: true, shouldValidate: true })}
        />
      </AdvancedFields>

      <CmsActionBar raised>
          <Button variant="outlined" color="secondary" onClick={cancel} disabled={busy}>Hủy</Button>
          {!editing && <Button type="submit" variant="outlined" disabled={busy} onClick={() => setAddAnother(true)}>Lưu và thêm phòng khác</Button>}
          <Button type="submit" variant="contained" startIcon={<Save size={18} />} disabled={busy} onClick={() => setAddAnother(false)}>
            {busy ? 'Đang lưu…' : 'Lưu phòng'}
          </Button>
      </CmsActionBar>
    </Stack>
  </Box>;
}

export function RoomEditorPage({ roomTypeId }: { roomTypeId?: string }) {
  const editing = Boolean(roomTypeId);
  const query = useRoomQuery(roomTypeId, 'cms');

  if (editing && query.isPending) {
    return <LoadingState label="Đang tải phòng…" minHeight={320} />;
  }
  if (editing && query.isError) {
    return <ErrorState
      title="Không tải được phòng"
      description="Phòng không tồn tại hoặc bạn không có quyền truy cập."
      action={<Button color="inherit" onClick={() => void query.refetch()}>Thử lại</Button>}
    />;
  }

  return <RoomEditorForm key={roomTypeId || 'new'} room={query.data || undefined} />;
}
