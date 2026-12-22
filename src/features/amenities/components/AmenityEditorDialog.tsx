import { Button, MenuItem, Stack, TextField } from '@mui/material';
import { CmsDialog } from '../../../components/cms';
import { amenityWriteSchema, type Amenity, type AmenityCategory, type AmenityScope } from '@tinyhouse/contracts';
import { Controller, useForm, z, zodResolver } from '../../../app/forms';
import { toast } from '../../../lib/toast';
import { useSaveAmenityMutation } from '../api';
import { AMENITY_CATEGORY_LABELS, amenityErrorMessage, categoryOptions, scopeLabel } from '../amenityPresentation';

const schema = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập tên tiện ích.').max(160),
  category: z.string().min(1, 'Vui lòng chọn nhóm tiện ích.'),
});

type Values = z.infer<typeof schema>;

export function AmenityEditorDialog({
  scope,
  amenity,
  onClose,
}: {
  scope: AmenityScope;
  amenity?: Amenity;
  onClose: () => void;
}) {
  const save = useSaveAmenityMutation();
  const categories = categoryOptions(scope);
  const { register, control, handleSubmit, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema),
    defaultValues: {
      name: amenity?.name || '',
      category: amenity?.category || categories[0],
    },
  });
  const busy = isSubmitting || save.isPending;

  return <CmsDialog plain title={amenity ? 'Chỉnh sửa tiện ích' : 'Thêm tiện ích'} subtitle={scopeLabel(scope)} maxWidth="sm" busy={busy} onClose={onClose}
      onSubmit={handleSubmit(async (values) => {
      try {
        const payload = amenityWriteSchema.parse({
          name: values.name,
          scope,
          category: values.category as AmenityCategory,
          sortOrder: amenity?.sortOrder ?? 0,
        });
        await save.mutateAsync({ id: amenity?.id, data: payload });
        toast.success(amenity ? 'Đã cập nhật tiện ích.' : 'Đã thêm tiện ích.');
        onClose();
      } catch (error) {
        toast.error(amenityErrorMessage(error));
      }
    })}
      footer={<>
        <Button variant="outlined" color="secondary" onClick={onClose} disabled={busy}>Hủy</Button>
        <Button type="submit" variant="contained" disabled={busy}>{busy ? 'Đang lưu…' : 'Lưu tiện ích'}</Button>
      </>}>
        <Stack spacing={2.25}>
          <TextField
            {...register('name')}
            label="Tên tiện ích"
            required
            autoFocus
            disabled={busy}
            error={Boolean(errors.name)}
            helperText={errors.name?.message}
          />
          <Controller control={control} name="category" render={({ field }) => <TextField
            {...field}
            select
            label="Nhóm tiện ích"
            disabled={busy}
            error={Boolean(errors.category)}
            helperText={errors.category?.message}
          >
            {categories.map((category) => <MenuItem key={category} value={category}>
              {AMENITY_CATEGORY_LABELS[category]}
            </MenuItem>)}
          </TextField>} />
        </Stack>
      </CmsDialog>;
}
