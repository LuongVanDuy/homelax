import { Button, Checkbox, MenuItem, Stack, TextField } from '@mui/material';
import { CmsDialog } from '../../../components/cms';
import { useQuery } from '@tanstack/react-query';
import { USER_STATUSES, isAffiliateOnlyRole, isCombinableRoleCode, type UserSummary, type UserStatus } from '@tinyhouse/contracts';
import { Controller, useForm, z, zodResolver } from '../../../app/forms';
import { SearchSelect } from '../../../components/ui/forms/SearchSelect';
import { toast } from '../../../lib/toast';
import { ApiClient } from '../../../services/apiClient';
import type { RoleSummary } from '../../roles/api/role.queries';
import { useProvisionUserMutation, useSaveUserMutation } from '../api';
import { canonicalUserStatus, userErrorMessage } from '../userPresentation';
import { UserPasswordField } from './UserPasswordField';

type Props = {
  user?: UserSummary;
  roles: RoleSummary[];
  currentUserId: string;
  initialRoleCode?: string;
  /** Prefill from an intake request; staff still choose the role and email. */
  initialValues?: { name: string; phone: string };
  lockRole?: boolean;
  title?: string;
  onClose: () => void;
};

const fields = z.object({
  name: z.string().trim().min(1, 'Vui lòng nhập họ tên.'),
  email: z.string().trim().min(1, 'Vui lòng nhập email.').email('Email chưa đúng định dạng.'),
  phone: z.string().trim().refine((value) => !value || /^[+\d][\d\s().-]{5,19}$/.test(value), 'Số điện thoại chưa đúng định dạng.'),
  roleCode: z.string().min(1, 'Vui lòng chọn vai trò.'),
  extraRoleCodes: z.array(z.string()),
  status: z.string().refine((value) => USER_STATUSES.includes(value as UserStatus), 'Vui lòng chọn trạng thái.'),
  b2cManagerId: z.string(),
  password: z.string(),
  confirmPassword: z.string(),
});
type Values = z.infer<typeof fields>;

export function UserEditorDialog({ user, roles, currentUserId, initialRoleCode = '', initialValues, lockRole = false, title, onClose }: Props) {
  const save = useSaveUserMutation();
  const provision = useProvisionUserMutation();
  const isSelf = user?.id === currentUserId;
  const schema = fields.superRefine((values, context) => {
    if (!user && values.password.length < 8) context.addIssue({ code: 'custom', path: ['password'], message: 'Mật khẩu cần ít nhất 8 ký tự.' });
    if (!user && values.password !== values.confirmPassword) context.addIssue({ code: 'custom', path: ['confirmPassword'], message: 'Mật khẩu xác nhận chưa khớp.' });
  });
  const { control, register, handleSubmit, setValue, setError, watch, formState: { errors, isSubmitting } } = useForm<Values>({
    resolver: zodResolver(schema), mode: 'onTouched',
    defaultValues: {
      name: user?.name || initialValues?.name || '', email: user?.email || '', phone: user?.phone || initialValues?.phone || '', roleCode: user?.roleCode || initialRoleCode,
      extraRoleCodes: user?.extraRoleCodes || [],
      status: user ? canonicalUserStatus(user.status) : 'Hoạt động', b2cManagerId: '', password: '', confirmPassword: '',
    },
  });
  const affiliateOnly = roles.length > 0 && roles.every((role) => isAffiliateOnlyRole(role.code));
  const roleCode = watch('roleCode');
  const collaborator = isAffiliateOnlyRole(roleCode);
  const managers = useQuery({
    queryKey: ['b2c-managers', 'user-editor'], enabled: !user && collaborator,
    queryFn: async () => await ApiClient.get('/v2/b2c/managers', { bypassCache: true }) as { id: string; name: string }[],
  });
  const combinable = isCombinableRoleCode(roleCode);
  const extraRoleOptions = roles.filter((role) => role.code !== roleCode && isCombinableRoleCode(role.code));
  const extraRoleCodesFor = (values: Values) => combinable ? values.extraRoleCodes.filter((code) => code !== values.roleCode) : [];
  const bind = (name: 'name' | 'email' | 'phone' | 'confirmPassword') => {
    const field = register(name);
    return { ...field, inputRef: field.ref, ref: undefined, error: Boolean(errors[name]), helperText: errors[name]?.message };
  };

  return (
    <CmsDialog plain title={title || (user ? 'Chỉnh sửa tài khoản' : 'Tạo tài khoản')} maxWidth="sm" busy={isSubmitting} onClose={onClose}
      onSubmit={handleSubmit(async (values) => {
        try {
          const profile = { name: values.name, email: values.email, phone: values.phone };
          if (user) {
            const result = await save.mutateAsync({ id: user.id, ...profile, ...(!isSelf ? { roleCode: values.roleCode, extraRoleCodes: extraRoleCodesFor(values), status: values.status as UserStatus } : {}) });
            if (result.identityRefreshFailed) {
              toast.warning('Đã lưu tài khoản. Hãy tải lại trang để cập nhật thông tin phiên đăng nhập.');
              onClose();
              return;
            }
          } else {
            await provision.mutateAsync({ ...profile, roleCode: values.roleCode, extraRoleCodes: extraRoleCodesFor(values), status: values.status as UserStatus, password: values.password,
              ...(collaborator && values.b2cManagerId ? { b2cManagerId: values.b2cManagerId } : {}) });
          }
          toast.success(user ? 'Đã cập nhật tài khoản.' : 'Đã tạo tài khoản.');
          onClose();
        } catch (error) {
          const failure = error as { status?: number; payload?: { details?: { path: string; message: string }[] } };
          const fieldErrors = failure.payload?.details || [];
          for (const issue of fieldErrors) {
            if (['name', 'email', 'phone', 'roleCode', 'extraRoleCodes', 'status', 'password'].includes(issue.path)) {
              setError(issue.path as keyof Values, { message: issue.message }, { shouldFocus: true });
            }
          }
          if (failure.status === 409 && !fieldErrors.length) setError('email', { message: 'Email đã được sử dụng.' }, { shouldFocus: true });
          toast.error(userErrorMessage(error));
        }
      })}
      footer={<>
        <Button variant="outlined" color="secondary" onClick={onClose} disabled={isSubmitting}>Hủy</Button>
          <Button variant="contained" type="submit" disabled={isSubmitting || !roles.length}>
            {isSubmitting ? 'Đang lưu…' : user ? 'Lưu thay đổi' : 'Tạo tài khoản'}
          </Button>
      </>}>
          <Stack spacing={3}>
            <TextField {...bind('name')} label="Họ và tên" autoComplete="name" required autoFocus disabled={isSubmitting} />
            <TextField {...bind('email')} label="Email đăng nhập" type="email" autoComplete="off" required disabled={isSubmitting} />
            <TextField {...bind('phone')} label="Số điện thoại" type="tel" autoComplete="tel" disabled={isSubmitting} />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
              <Controller name="roleCode" control={control} render={({ field }) => (
                <SearchSelect label={affiliateOnly ? 'Nhóm CTV' : 'Vai trò'} placeholder="Chọn hoặc gõ để tìm" value={field.value} onChange={field.onChange} required disableClearable={Boolean(field.value)}
                  options={roles.map((role) => ({ id: role.code, label: role.name }))} currentLabel={user?.roleName || undefined}
                  disabled={isSubmitting || isSelf || lockRole} error={Boolean(errors.roleCode)}
                  helperText={errors.roleCode?.message || (affiliateOnly ? 'Nhóm quyết định tỷ lệ hoa hồng.' : undefined)} />
              )} />
              <Controller name="status" control={control} render={({ field }) => (
                <TextField {...field} inputRef={field.ref} ref={undefined} label="Trạng thái" select required fullWidth
                  disabled={isSubmitting || isSelf} error={Boolean(errors.status)} helperText={errors.status?.message}>
                  <MenuItem value="" disabled>Chọn trạng thái</MenuItem>
                  {USER_STATUSES.map((status) => <MenuItem key={status} value={status}>{status}</MenuItem>)}
                </TextField>
              )} />
            </Stack>
            {!user && collaborator && <Controller name="b2cManagerId" control={control} render={({ field }) => (
              <SearchSelect label="Người phụ trách CTV" people placeholder="Gõ tên để tìm, để trống nếu phân công sau" value={field.value} onChange={field.onChange}
                options={(managers.data || []).map((manager) => ({ id: manager.id, label: manager.name }))} loading={managers.isFetching} disabled={isSubmitting} />
            )} />}
            {!lockRole && !affiliateOnly && combinable && <Controller name="extraRoleCodes" control={control} render={({ field }) => (
              <TextField label="Gộp thêm vai trò (không bắt buộc)" select fullWidth
                value={combinable ? field.value.filter((code) => code !== roleCode) : []}
                onChange={(event) => field.onChange(typeof event.target.value === 'string' ? event.target.value.split(',') : event.target.value)}
                disabled={isSubmitting || isSelf || !combinable || !extraRoleOptions.length}
                error={Boolean(errors.extraRoleCodes)}
                helperText={errors.extraRoleCodes?.message || (combinable
                  ? 'Tài khoản có quyền của vai trò chính cộng thêm các vai trò được chọn, ví dụ BTV + Quản lý tòa nhà.'
                  : 'Vai trò chính này không gộp được với vai trò khác.')}
                slotProps={{ select: {
                  multiple: true,
                  renderValue: (value) => (value as string[]).map((code) => roles.find((role) => role.code === code)?.name || code).join(', '),
                } }}>
                {extraRoleOptions.map((role) => <MenuItem key={role.id} value={role.code}>
                  <Checkbox size="small" checked={field.value.includes(role.code)} sx={{ py: 0, ml: -1 }} />{role.name}
                </MenuItem>)}
              </TextField>
            )} />}
            {!user && <>
              <Controller name="password" control={control} render={({ field }) => (
                <UserPasswordField field={field} disabled={isSubmitting} error={errors.password?.message} onGenerate={(password) => {
                  setValue('password', password, { shouldValidate: true });
                  setValue('confirmPassword', password, { shouldValidate: true });
                }} />
              )} />
              <TextField {...bind('confirmPassword')} label="Nhập lại mật khẩu" type="password" autoComplete="new-password" required disabled={isSubmitting} />
            </>}
          </Stack>
        </CmsDialog>
  );
}
