import { CmsPageHeader, CmsActionBar, CmsPanel } from '../../../components/cms';
import { Box, Button, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { ArrowLeft, Save } from 'lucide-react';
import { buildingWriteSchema, inventorySlugSchema, media360ListSchema } from '@tinyhouse/contracts';
import { useNavigate } from 'react-router';
import { routeHref } from '../../../app/router/routePaths';
import { Controller, useForm, z, zodResolver } from '../../../app/forms';
import { AdvancedFields } from '../../../components/ui/forms/AdvancedFields';
import { ErrorState } from '../../../components/ui/feedback/ErrorState';
import { LoadingState } from '../../../components/ui/feedback/LoadingState';
import { toast } from '../../../lib/toast';
import { AmenityMultiSelect } from '../../amenities/components/AmenityMultiSelect';
import { Media360Field } from '../../inventory/components/Media360Field';
import { useBuildingQuery, useSaveBuildingMutation } from '../api';
import { buildingErrorMessage } from '../buildingPresentation';
import type { BuildingRecord } from '../building.types';
import { BuildingImageGalleryField } from '../components/BuildingImageGalleryField';
import { BuildingMapField } from '../components/BuildingMapField';
import { HanoiWardSelect } from '../../locations/components/HanoiWardSelect';
import { HANOI_CITY } from '../../locations/hanoiWards';

const formSchema = z.object({
  slug: inventorySlugSchema,
  code: z.string().trim().min(1, 'Vui lòng nhập mã tòa.').max(80),
  ownerType: z.enum(['tiny', 'partner']),
  address: z.string().trim().min(1, 'Vui lòng nhập địa chỉ tòa nhà.').max(500),
  ward: z.string().trim().max(160),
  latitude: z.string().trim(),
  longitude: z.string().trim(),
  hostName: z.string().trim().min(1, 'Vui lòng nhập tên chủ nhà/người quản lý.').max(160),
  hostPhone: z.string().trim().min(1, 'Vui lòng nhập số điện thoại.').max(50),
  hostEmail: z.string().trim().refine(
    (value) => !value || z.string().email().safeParse(value).success,
    'Email không hợp lệ.',
  ),
  images: z.array(z.string()).max(25),
  media360: media360ListSchema,
  amenityIds: z.array(z.string()),
}).superRefine((value, context) => {
  const hasLat = value.latitude !== '';
  const hasLng = value.longitude !== '';
  if (hasLat !== hasLng) {
    context.addIssue({
      code: 'custom',
      path: hasLat ? ['longitude'] : ['latitude'],
      message: 'Vĩ độ và kinh độ phải nhập cùng nhau.',
    });
  }
  if (hasLat) {
    const lat = Number(value.latitude);
    const lng = Number(value.longitude);
    if (!Number.isFinite(lat) || lat < -90 || lat > 90) {
      context.addIssue({ code: 'custom', path: ['latitude'], message: 'Vĩ độ không hợp lệ.' });
    }
    if (!Number.isFinite(lng) || lng < -180 || lng > 180) {
      context.addIssue({ code: 'custom', path: ['longitude'], message: 'Kinh độ không hợp lệ.' });
    }
  }
});

type FormValues = z.infer<typeof formSchema>;

function SectionCard({ title, children }: { title?: string; children: React.ReactNode }) {
  return <CmsPanel title={title}><Box sx={{ pt: title ? 0.75 : 0 }}>{children}</Box></CmsPanel>;
}

function BuildingEditorForm({ building }: { building?: BuildingRecord }) {
  const navigate = useNavigate();
  const mutation = useSaveBuildingMutation();
  const editing = Boolean(building);
  const { register, control, handleSubmit, setValue, watch, formState: { errors, isSubmitting } } = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      code: building?.code || '',
      slug: building?.slug || '',
      ownerType: building?.ownerType || 'tiny',
      address: building?.address || '',
      ward: building?.ward || '',
      latitude: building?.latitude == null ? '' : String(building.latitude),
      longitude: building?.longitude == null ? '' : String(building.longitude),
      hostName: building?.hostName || '',
      hostPhone: building?.hostPhone || '',
      hostEmail: building?.hostEmail || '',
      images: building?.images || [],
      media360: building?.media360 || [],
      amenityIds: building?.amenityIds || [],
    },
  });
  const values = watch();
  const busy = isSubmitting || mutation.isPending;

  const bind = (name: Exclude<keyof FormValues, 'ownerType' | 'images' | 'media360' | 'amenityIds'>) => {
    const field = register(name);
    return {
      ...field,
      inputRef: field.ref,
      ref: undefined,
      error: Boolean(errors[name]),
      helperText: errors[name]?.message,
    };
  };

  const cancel = () => navigate('/cms/buildings');

  return <Box
    component="form"
    sx={{
      '& .MuiInputBase-root': { minHeight: 44 },
      '& .MuiFormHelperText-root': { mt: 0.5 },
      '& .MuiInputLabel-root': { fontSize: 14 },
    }}
    onSubmit={handleSubmit(async (form) => {
    try {
      const payload = buildingWriteSchema.parse({
        ...(building ? { id: building.id } : {}),
        code: form.code,
        slug: form.slug,
        name: form.code,
        ownerType: form.ownerType,
        isTiny: form.ownerType === 'tiny',
        address: form.address,
        city: HANOI_CITY,
        province: HANOI_CITY,
        ward: form.ward,
        ...(form.latitude !== '' && form.longitude !== ''
          ? { latitude: Number(form.latitude), longitude: Number(form.longitude) }
          : {}),
        hostName: form.hostName,
        hostPhone: form.hostPhone,
        hostEmail: form.hostEmail,
        images: form.images,
        media360: form.media360,
        coverImage: form.images[0] || '',
        amenityIds: form.amenityIds,
      });
      const saved = await mutation.mutateAsync({ id: building?.id, data: payload });
      toast.success(building ? 'Đã cập nhật tòa nhà.' : 'Đã tạo tòa nhà. Tiếp tục thêm phòng cho tòa.');
      navigate(building ? '/cms/buildings' : `/cms/rooms/new?building=${encodeURIComponent(saved.id)}`);
    } catch (error) {
      toast.error(buildingErrorMessage(error));
    }
  })}>
    <Stack spacing={2}>
      <CmsPageHeader title={editing ? 'Chỉnh sửa tòa nhà' : 'Thêm tòa nhà'} description={editing ? `Tòa ${building?.code}` : 'Bước 1: thông tin tòa. Bước 2: thêm phòng và mã căn.'}
        navigation={<Button size="small" color="secondary" startIcon={<ArrowLeft size={17} />} onClick={cancel} disabled={busy} sx={{ ml: -1 }}>Danh sách tòa nhà</Button>} />

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', xl: '5fr 7fr' }, alignItems: 'stretch' }}>
        <SectionCard title="Thông tin tòa nhà">
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 2fr) minmax(140px, 1fr)' } }}>
            <TextField {...bind('code')} label="Mã tòa (tên tòa nhà)" placeholder="VD: HL01" required autoFocus disabled={busy}
              helperText={errors.code?.message || (!editing ? 'Mã tòa cũng là tên hiển thị của tòa nhà.'
                : values.slug ? 'Đổi mã sẽ cập nhật theo cho phòng và lịch xem.'
                  : 'Đổi mã sẽ cập nhật theo cho phòng và lịch xem; link cũ của tòa sẽ không còn dùng được.')}
              sx={{ gridColumn: { xs: '1', sm: '1 / -1' } }} />
            <TextField {...bind('slug')} label="Đường dẫn trên website (URL)" placeholder="vi-du-toa-nha" disabled={busy}
              helperText={errors.slug?.message || <>
                Để trống thì dùng mã tòa.
                {(values.slug || values.code) && <Box component="span" sx={{ display: 'block', overflowWrap: 'anywhere' }}>
                  Link trang: {`homelax.vn${routeHref.building(values.slug || values.code)}`}
                </Box>}
              </>}
              sx={{ gridColumn: { xs: '1', sm: '1 / -1' } }} />
            <Controller name="ownerType" control={control} render={({ field }) =>
              <TextField {...field} select fullWidth label="Loại hình" disabled={busy} sx={{ gridColumn: { xs: '1', sm: '1 / -1' } }}>
                <MenuItem value="tiny">Tòa Homelax</MenuItem>
                <MenuItem value="partner">Tòa đối tác</MenuItem>
              </TextField>
            } />
          </Box>
        </SectionCard>

        <SectionCard title="Chủ nhà / người quản lý">
          <Box sx={{ display: 'grid', gap: 1.5, gridTemplateColumns: { xs: '1fr', sm: 'minmax(0, 1.4fr) minmax(150px, .8fr)', lg: 'minmax(0, 1.4fr) 180px minmax(0, 1.2fr)' } }}>
            <TextField {...bind('hostName')} label="Họ tên" required disabled={busy} />
            <TextField {...bind('hostPhone')} label="Số điện thoại" required disabled={busy} />
            <TextField {...bind('hostEmail')} label="Email" type="email" disabled={busy} sx={{ gridColumn: { xs: '1', sm: '1 / -1', lg: 'auto' } }} />
          </Box>
        </SectionCard>
      </Box>

      <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', lg: 'minmax(0, 3fr) minmax(0, 2fr)' }, alignItems: 'stretch' }}>
        <SectionCard title="Địa chỉ & bản đồ">
          <Stack spacing={2}>
            <Stack spacing={1.5}>
              <TextField {...bind('address')} label="Địa chỉ tòa nhà" required disabled={busy} />
              <Controller name="ward" control={control} render={({ field }) => <HanoiWardSelect
                label="Phường / xã" allLabel="Chọn phường / xã" value={field.value}
                onChange={value => field.onChange(value === 'all' ? '' : value)} onBlur={field.onBlur} inputRef={field.ref}
                disabled={busy} error={Boolean(errors.ward)} helperText={errors.ward?.message}
              />} />
              {(errors.latitude || errors.longitude) && <Typography variant="caption" color="error">
                {errors.latitude?.message || errors.longitude?.message}
              </Typography>}
            </Stack>
            <BuildingMapField
              address={values.address}
              ward={values.ward}
              latitude={values.latitude}
              longitude={values.longitude}
              disabled={busy}
              onCoordinateChange={(latitude, longitude) => {
                setValue('latitude', latitude, { shouldDirty: true, shouldValidate: true });
                setValue('longitude', longitude, { shouldDirty: true, shouldValidate: true });
              }}
            />
          </Stack>
        </SectionCard>

        <SectionCard>
          <BuildingImageGalleryField
            images={values.images}
            disabled={busy}
            onChange={(images) => setValue('images', images, { shouldDirty: true, shouldValidate: true })}
          />
        </SectionCard>

      </Box>

      <SectionCard title="Tiện ích tòa nhà">
        <Controller name="amenityIds" control={control} render={({ field }) => <AmenityMultiSelect
          scope="building"
          value={field.value || []}
          onChange={field.onChange}
          disabled={busy}
          label="Tiện ích của tòa nhà"
        />} />
      </SectionCard>

      <AdvancedFields title="Thiết lập thêm" description="Ảnh hoặc tour 360°. Có thể bỏ qua.">
        <Media360Field
          label="Ảnh hoặc tour 360°"
          value={values.media360 || []}
          disabled={busy}
          onChange={(media360) => setValue('media360', media360, { shouldDirty: true, shouldValidate: true })}
        />
      </AdvancedFields>

      <CmsActionBar raised>
          <Button variant="outlined" color="secondary" onClick={cancel} disabled={busy}>Hủy</Button>
          <Button type="submit" variant="contained" startIcon={<Save size={18} />} disabled={busy}>
            {busy ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Lưu và thêm phòng'}
          </Button>
      </CmsActionBar>
    </Stack>
  </Box>;
}

export function BuildingEditorPage({ buildingId }: { buildingId?: string }) {
  const editing = Boolean(buildingId);
  const buildingQuery = useBuildingQuery(buildingId, 'cms');

  if (editing && buildingQuery.isPending) {
    return <LoadingState label="Đang tải thông tin tòa nhà…" minHeight={360} />;
  }
  if (editing && buildingQuery.isError) {
    return <ErrorState
      title="Không tải được tòa nhà"
      description="Tòa nhà không tồn tại hoặc bạn không có quyền truy cập."
      action={<Button color="inherit" onClick={() => void buildingQuery.refetch()}>Thử lại</Button>}
    />;
  }

  return <BuildingEditorForm key={buildingId || 'new'} building={buildingQuery.data || undefined} />;
}
