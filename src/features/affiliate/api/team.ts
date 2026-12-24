import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { b2cManagersSchema } from '@tinyhouse/contracts';
import { toast } from '../../../lib/toast';
import { ApiClient } from '../../../services/apiClient';
import { canonicalUserStatus } from '../../users/userPresentation';
import { getIdentityScope, type AppIdentity } from '../../auth/identityStore';

export type TeamStatus = 'Đã khóa' | 'Hoạt động';

export function teamStatusLabel(value: string) {
  const text = value.trim();
  return canonicalUserStatus(text) || canonicalUserStatus(text.toLowerCase())
    || (text.toLowerCase() === 'hoạt động' ? 'Hoạt động' : text || 'Chưa xác định');
}

export function useB2cManagersQuery(user: AppIdentity, enabled = true) {
  return useQuery({
    queryKey: ['b2c-managers', getIdentityScope(user)], enabled,
    queryFn: async () => b2cManagersSchema.parse(await ApiClient.get('/v2/b2c/managers', { bypassCache: true })),
  });
}

/** Assigns the B2C person in charge or locks/unlocks one CTV account. */
export function useUpdateTeamMember() {
  const cache = useQueryClient();
  return useMutation({
    mutationFn: ({ id, ...data }: { id: string; managerId?: string | null; status?: TeamStatus }) =>
      ApiClient.patch(`/v2/b2c/team/${encodeURIComponent(id)}`, data),
    onSuccess: async () => {
      await Promise.all([['b2c-team'], ['b2c-managers'], ['contacts', 'collaborators'], ['users']]
        .map(queryKey => cache.invalidateQueries({ queryKey })));
      toast.success('Đã cập nhật tài khoản.');
    },
    onError: () => toast.error('Không cập nhật được tài khoản.'),
  });
}
