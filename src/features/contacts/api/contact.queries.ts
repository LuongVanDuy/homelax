import { useQuery } from '@tanstack/react-query';
import {
  collaboratorPageSchema,
  collaboratorSummarySchema,
  customerPageSchema,
  customerSummarySchema,
  type CollaboratorListQuery,
} from '@tinyhouse/contracts';
import { ApiClient } from '../../../services/apiClient';
import { listQueryString } from '../../../lib/api/listQuery';
import { contactKeys, type ContactKind } from './contact.keys';

export type { CustomerSummary, CollaboratorSummary } from '@tinyhouse/contracts';

export function useContactQuery(kind: ContactKind, id: string | null) {
  return useQuery({
    queryKey: [...contactKeys.resource(kind), 'detail', id],
    queryFn: async () => {
      const result = await ApiClient.get(`/v2/${kind}/${encodeURIComponent(id ?? '')}`, { bypassCache: true });
      return kind === 'customers' ? customerSummarySchema.parse(result) : collaboratorSummarySchema.parse(result);
    },
    enabled: Boolean(id),
  });
}

async function fetchContactsPage(kind: ContactKind, params: Partial<CollaboratorListQuery>) {
  const result = await ApiClient.get(`/v2/${kind}${listQueryString(params)}`, { bypassCache: true });
  return kind === 'customers'
    ? customerPageSchema.parse(result)
    : collaboratorPageSchema.parse(result);
}

export function useContactsPageQuery(
  kind: ContactKind,
  params: Partial<CollaboratorListQuery>,
  enabled = true,
) {
  return useQuery({
    queryKey: contactKeys.list(kind, params),
    queryFn: () => fetchContactsPage(kind, params),
    staleTime: 30_000,
    refetchOnMount: 'always',
    placeholderData: (previous) => previous,
    enabled,
  });
}

export function useContactsQuery(kind: ContactKind, enabled = true) {
  const params = { page: 1, pageSize: 500, archived: 'all', sort: 'createdAt', order: 'desc' } as const;
  return useQuery({
    queryKey: contactKeys.list(kind, params),
    queryFn: () => fetchContactsPage(kind, params),
    select: (page) => page.items,
    staleTime: 30_000,
    refetchOnMount: 'always',
    enabled,
  });
}
