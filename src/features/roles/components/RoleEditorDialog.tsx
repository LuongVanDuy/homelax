import { CmsBadge as Chip, CmsDialog, CmsDialogColumns, CmsPanel } from '../../../components/cms';
import { Alert, Box, Button, Checkbox, FormControlLabel, FormHelperText, MenuItem, Stack, TextField, Typography } from '@mui/material';
import { CMS_ROLE_SCREENS, COMMISSION_HISTORY_ROLE_CODES, ROLE_RESERVED_CODES, roleWriteSchema, type RoleSummary, type RoleWrite } from '@tinyhouse/contracts';
import { Controller, useForm, z, zodResolver } from '../../../app/forms';
import { AdvancedFields } from '../../../components/ui/forms/AdvancedFields';
import { getCmsNavigation } from '../../cms/navigation';
import { BOOKING_LEVELS, bookingLevelOf, DEAL_LEVELS, dealLevelOf } from '../roleLevels';
import { toast } from '../../../lib/toast';
import { useSaveRoleMutation, useUpdateRoleMutation } from '../api';
import { editableRoleScreens, isFixedAuthorityRole, isSystemRole, roleErrorMessage, unsupportedRoleScreens } from '../rolePresentation';

type Props = { role?: RoleSummary; duplicate?: boolean; onClose: () => void };
const formSchema = roleWriteSchema.safeExtend({
  name: z.string().trim().min(1, 'Vui lòng nhập tên vai trò.').max(120, 'Tên vai trò không quá 120 ký tự.'),
  code: z.string().trim().min(1, 'Vui lòng nhập mã vai trò.').max(64, 'Mã vai trò không quá 64 ký tự.')
    .regex(/^[a-z][a-z0-9_]*$/, 'Dùng chữ thường, số và dấu gạch dưới; bắt đầu bằng chữ.'),
  description: z.string().trim().max(1000, 'Mô tả không quá 1.000 ký tự.'),
  allowedScreens: z.array(z.enum(CMS_ROLE_SCREENS.map((screen) => screen.code))),
});
type Values = z.infer<typeof formSchema>;
// Booking and deal pages follow their access level below, so the two can never disagree.
const LEVEL_SCREENS = ['bookings', 'deals'];
const SCREENS = CMS_ROLE_SCREENS.filter((screen) => !LEVEL_SCREENS.includes(screen.code));
type Switch = { name: 'bookingCanAssign' | 'bookingCanReassign' | 'bookingCanTransition' | 'bookingCanCancel' | 'bookingCanReschedule'
  | 'dealCanCreate' | 'dealCanCreateDirect' | 'dealCanManageContractDeposit' | 'dealCanManageRentalSchedule' | 'dealCanManageLifecycle'; label: string; assigned?: boolean };
/** `assigned` rights also work for people who only see their own records. */
const BOOKING_SWITCHES: Switch[] = [
  { name: 'bookingCanAssign', label: 'Phân công lịch chưa có người phụ trách' },
  { name: 'bookingCanReassign', label: 'Giao lại hoặc gỡ người phụ trách' },
  { name: 'bookingCanTransition', label: 'Ghi nhận đã xem (xác nhận lịch: chỉ khi xem mọi lịch)', assigned: true },
  { name: 'bookingCanReschedule', label: 'Đổi ngày, giờ xem', assigned: true },
  { name: 'bookingCanCancel', label: 'Hủy lịch', assigned: true },
];
const DEAL_SWITCHES: Switch[] = [
  { name: 'dealCanCreate', label: 'Tạo giao dịch từ lịch xem' },
  { name: 'dealCanCreateDirect', label: 'Tạo giao dịch khi khách thuê luôn' },
  { name: 'dealCanManageContractDeposit', label: 'Cập nhật hợp đồng và tiền cọc' },
  { name: 'dealCanManageRentalSchedule', label: 'Cập nhật ngày ở' },
  { name: 'dealCanManageLifecycle', label: 'Đổi căn, hủy giao dịch' },
];

export function RoleEditorDialog({ role, duplicate = false, onClose }: Props) {
  const create = useSaveRoleMutation();
  const update = useUpdateRoleMutation();
  const editing = Boolean(role && !duplicate);
  const system = Boolean(editing && role && isSystemRole(role.code));
  const fixedAuthority = Boolean(editing && role && isFixedAuthorityRole(role.code));
  const authorityLocked = system || fixedAuthority;
  const hasCommissionHistory = editing && COMMISSION_HISTORY_ROLE_CODES.some(code => code === role?.code);
  const fixedScreens = role?.code === 'commission_accountant' ? ['commissionHistory'] as const : [] as const;
  const unsupported = role && editing ? unsupportedRoleScreens(role) : [];
  const schema = formSchema.superRefine((values, context) => {
    if (!editing && (ROLE_RESERVED_CODES as readonly string[]).includes(values.code)) {
      context.addIssue({ code: 'custom', path: ['code'], message: 'Mã này dành riêng cho hệ thống.' });
    }
  });
  const { register, control, handleSubmit, setError, setValue, watch, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema), mode: 'onTouched',
    defaultValues: {
      name: role ? duplicate ? `${role.name} (bản sao)` : role.name : '',
      code: editing ? role?.code || '' : '', description: role?.description || '',
      allowedScreens: fixedAuthority ? [...fixedScreens] : editableRoleScreens(role),
      bookingScope: system ? 'all' : fixedAuthority ? 'none' : role?.bookingScope || 'none',
      bookingCanAssign: system ? true : fixedAuthority ? false : role?.bookingCanAssign || false,
      bookingCanReassign: system ? true : fixedAuthority ? false : role?.bookingCanReassign || false,
      bookingCanTransition: system ? true : fixedAuthority ? false : role?.bookingCanTransition || false,
      bookingCanCancel: system ? true : fixedAuthority ? false : role?.bookingCanCancel || false,
      bookingCanReschedule: system ? true : fixedAuthority ? false : role?.bookingCanReschedule || false,
      dealScope: system ? 'all' : fixedAuthority ? 'none' : role?.dealScope || 'none',
      dealCanCreate: system ? true : fixedAuthority ? false : role?.dealCanCreate || false,
      dealCanCreateDirect: system ? true : fixedAuthority ? false : role?.dealCanCreateDirect || false,
      dealCanManageContractDeposit: system ? true : fixedAuthority ? false : role?.dealCanManageContractDeposit || false,
      dealCanManageRentalSchedule: system ? true : fixedAuthority ? false : role?.dealCanManageRentalSchedule || false,
      dealCanManageLifecycle: system ? true : fixedAuthority ? false : role?.dealCanManageLifecycle || false,
    },
  });
  const values = watch();
  const bookingLevel = bookingLevelOf(values);
  const dealLevel = dealLevelOf(values);
  const applyLevel = (screen: 'bookings' | 'deals', rights: Partial<Values>, enabled: boolean) => {
    for (const [key, value] of Object.entries(rights)) setValue(key as keyof Values, value as never, { shouldDirty: true });
    const others = values.allowedScreens.filter((code) => code !== screen);
    setValue('allowedScreens', enabled ? [...others, screen] : others, { shouldDirty: true, shouldValidate: true });
  };
  const preview = getCmsNavigation({ roleCode: editing ? values.code : 'custom_role', allowedScreens: system ? ['*'] : values.allowedScreens })
    .filter((item) => !('navigationOnly' in item && item.navigationOnly));
  const bookingScope = watch('bookingScope');
  const dealScope = watch('dealScope');
  const bind = (name: 'name' | 'code' | 'description') => {
    const field = register(name);
    return { ...field, inputRef: field.ref, ref: undefined, error: Boolean(errors[name]), helperText: errors[name]?.message };
  };

  const renderSwitch = ({ name, label, assigned }: Switch, scope: string) => <Controller key={name} name={name} control={control} render={({ field }) => <Box>
    <FormControlLabel label={label} sx={{ mr: 0, minHeight: 40 }} control={<Checkbox checked={field.value} onChange={(_, checked) => field.onChange(checked)}
      disabled={isSubmitting || (assigned ? scope === 'none' : scope !== 'all')} />} />
    {errors[name]?.message && <FormHelperText error>{errors[name].message}</FormHelperText>}
  </Box>} />;

  return (
    <CmsDialog subtitle={authorityLocked ? 'Quyền của vai trò này do hệ thống cố định. Bạn chỉ sửa được tên và mô tả.' : undefined}
      badge={system ? <Chip label="Toàn quyền" size="small" color="primary" /> : undefined} title={editing ? 'Chỉnh sửa vai trò' : duplicate ? 'Nhân bản vai trò' : 'Tạo vai trò'} busy={isSubmitting} onClose={onClose}
      onSubmit={handleSubmit(async (values) => {
        try {
          const payload: RoleWrite = {
            name: values.name,
            code: values.code,
            description: values.description,
            allowedScreens: system ? ['*'] : fixedAuthority ? [...fixedScreens] : values.allowedScreens,
            bookingScope: system ? 'all' : fixedAuthority ? 'none' : values.bookingScope,
            bookingCanAssign: system ? true : fixedAuthority ? false : values.bookingCanAssign,
            bookingCanReassign: system ? true : fixedAuthority ? false : values.bookingCanReassign,
            bookingCanTransition: system ? true : fixedAuthority ? false : values.bookingCanTransition,
            bookingCanCancel: system ? true : fixedAuthority ? false : values.bookingCanCancel,
            bookingCanReschedule: system ? true : fixedAuthority ? false : values.bookingCanReschedule,
            dealScope: system ? 'all' : fixedAuthority ? 'none' : values.dealScope,
            dealCanCreate: system ? true : fixedAuthority ? false : values.dealCanCreate,
            dealCanCreateDirect: system ? true : fixedAuthority ? false : values.dealCanCreateDirect,
            dealCanManageContractDeposit: system ? true : fixedAuthority ? false : values.dealCanManageContractDeposit,
            dealCanManageRentalSchedule: system ? true : fixedAuthority ? false : values.dealCanManageRentalSchedule,
            dealCanManageLifecycle: system ? true : fixedAuthority ? false : values.dealCanManageLifecycle,
          };
          const result = editing && role ? await update.mutateAsync({ id: role.id, role: payload }) : await create.mutateAsync(payload);
          if (result.identityRefreshFailed) toast.warning('Đã lưu vai trò. Hãy tải lại trang để cập nhật phiên đăng nhập.');
          else toast.success(editing ? 'Đã cập nhật vai trò.' : 'Đã tạo vai trò.');
          onClose();
        } catch (error) {
          const failure = error as { status?: number; payload?: { details?: { path: string; message: string }[] } };
          const details = failure.payload?.details || [];
          for (const issue of details) {
            if (['name', 'code', 'description', 'allowedScreens', 'bookingScope', 'bookingCanAssign', 'bookingCanReassign', 'bookingCanTransition', 'bookingCanCancel', 'bookingCanReschedule', 'dealScope', 'dealCanCreate', 'dealCanCreateDirect', 'dealCanManageContractDeposit', 'dealCanManageRentalSchedule', 'dealCanManageLifecycle'].includes(issue.path)) {
              setError(issue.path as keyof Values, { message: issue.message }, { shouldFocus: true });
            }
          }
          if (failure.status === 409 && !details.length) setError('code', { message: 'Mã vai trò đã được sử dụng.' }, { shouldFocus: true });
          toast.error(roleErrorMessage(error));
        }
      })}
      footer={<>
        <Button variant="outlined" color="secondary" onClick={onClose} disabled={isSubmitting}>Hủy</Button>
          <Button variant="contained" type="submit" disabled={isSubmitting}>{isSubmitting ? 'Đang lưu…' : editing ? 'Lưu thay đổi' : 'Tạo vai trò'}</Button>
      </>}>
      <CmsDialogColumns main={<>
        <CmsPanel title="Thông tin">
          <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' }, gap: 2, pt: 0.75 }}>
            <TextField {...bind('name')} label="Tên vai trò" required autoFocus disabled={isSubmitting} />
            <TextField {...bind('code')} label="Mã vai trò" required disabled={isSubmitting || editing} placeholder="vi_du_vai_tro"
              slotProps={{ htmlInput: { autoCapitalize: 'none', spellCheck: false } }} />
            <TextField {...bind('description')} label="Mô tả" multiline minRows={2} disabled={isSubmitting} sx={{ gridColumn: '1 / -1' }} />
          </Box>
        </CmsPanel>

        {!authorityLocked && <CmsPanel title="Xử lý khách hàng">
          <Box sx={{ display: 'grid', gap: 2, pt: 0.75, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } }}>
            <TextField select label="Lịch xem phòng" value={bookingLevel} disabled={isSubmitting}
              error={Boolean(errors.bookingScope)} helperText={errors.bookingScope?.message}
              onChange={(event) => { const level = BOOKING_LEVELS.find((item) => item.id === event.target.value); if (level) applyLevel('bookings', level.rights, level.id !== 'none'); }}>
              {BOOKING_LEVELS.map((level) => <MenuItem key={level.id} value={level.id}>{level.label}</MenuItem>)}
              {bookingLevel === 'custom' && <MenuItem value="custom">Tùy chỉnh riêng</MenuItem>}
            </TextField>
            <TextField select label="Giao dịch thuê" value={dealLevel} disabled={isSubmitting}
              error={Boolean(errors.dealScope)} helperText={errors.dealScope?.message}
              onChange={(event) => { const level = DEAL_LEVELS.find((item) => item.id === event.target.value); if (level) applyLevel('deals', level.rights, level.id !== 'none'); }}>
              {DEAL_LEVELS.map((level) => <MenuItem key={level.id} value={level.id}>{level.label}</MenuItem>)}
              {dealLevel === 'custom' && <MenuItem value="custom">Tùy chỉnh riêng</MenuItem>}
            </TextField>
          </Box>
        </CmsPanel>}

        {!authorityLocked && <CmsPanel title="Các mục khác">
          <Controller name="allowedScreens" control={control} render={({ field }) => {
            const selected = field.value.filter(code => code !== 'commissionHistory');
            return <Box sx={{ display: 'grid', columnGap: 2, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } }}>
              {SCREENS.map((screen) => <FormControlLabel key={screen.code} sx={{ mr: 0, minHeight: 44 }}
                label={screen.code === 'commissionHistory' ? 'Hoa hồng (cố định theo vai trò)' : screen.label}
                control={<Checkbox name={`${field.name}.${screen.code}`}
                  checked={screen.code === 'commissionHistory' ? hasCommissionHistory : selected.includes(screen.code)}
                  disabled={isSubmitting || screen.code === 'commissionHistory'} onBlur={field.onBlur}
                  onChange={(_, checked) => field.onChange(checked ? [...selected, screen.code] : selected.filter((code) => code !== screen.code))} />} />)}
            </Box>;
          }} />
          {errors.allowedScreens?.message && <FormHelperText error>{errors.allowedScreens.message}</FormHelperText>}
          {unsupported.length > 0 && <Alert severity="warning" sx={{ mt: 1 }}>Quyền cũ sẽ bỏ khi lưu: {unsupported.join(', ')}.</Alert>}
        </CmsPanel>}

        {!authorityLocked && <AdvancedFields title="Tùy chỉnh từng quyền" description="Chỉ cần khi các mức có sẵn chưa phù hợp.">
          <Box sx={{ display: 'grid', gap: 3, gridTemplateColumns: { xs: 'minmax(0, 1fr)', sm: 'repeat(2, minmax(0, 1fr))' } }}>
            <Stack spacing={0.5}>
              <Controller name="bookingScope" control={control} render={({ field }) => <TextField {...field} select label="Lịch được xem" disabled={isSubmitting} sx={{ mb: 1 }}>
                <MenuItem value="none">Không xem lịch</MenuItem>
                <MenuItem value="assigned">Chỉ lịch được giao</MenuItem>
                <MenuItem value="all">Mọi lịch</MenuItem>
              </TextField>} />
              {BOOKING_SWITCHES.map((item) => renderSwitch(item, bookingScope))}
            </Stack>
            <Stack spacing={0.5}>
              <Controller name="dealScope" control={control} render={({ field }) => <TextField {...field} select label="Giao dịch được xem" disabled={isSubmitting} sx={{ mb: 1 }}>
                <MenuItem value="none">Không xem giao dịch</MenuItem>
                <MenuItem value="assigned">Chỉ giao dịch được giao</MenuItem>
                <MenuItem value="all">Mọi giao dịch</MenuItem>
              </TextField>} />
              {DEAL_SWITCHES.map((item) => renderSwitch(item, dealScope))}
            </Stack>
          </Box>
        </AdvancedFields>}
      </>} side={<CmsPanel title="Người dùng sẽ thấy trong menu">
        {preview.length ? <Stack component="ul" spacing={0.25} sx={{ listStyle: 'none', m: 0, p: 0 }}>
          {preview.map(({ code, label, icon: Icon }) => <Stack component="li" key={code} direction="row" sx={{ alignItems: 'center', gap: 1.25, minHeight: 36 }}>
            <Box sx={{ display: 'flex', color: 'text.secondary' }}><Icon size={18} aria-hidden="true" /></Box>
            <Typography variant="body2" sx={{ fontWeight: 600 }}>{label}</Typography>
          </Stack>)}
        </Stack> : <Typography variant="body2" color="text.secondary">Chưa có mục nào. Tài khoản sẽ không vào được trang quản trị.</Typography>}
      </CmsPanel>} />
    </CmsDialog>
  );
}
