import { useEffect } from 'react';

type PageQuery = {
  data?: { pagination: { total: number } };
  isPlaceholderData: boolean;
  isError: boolean;
};

export function useCmsPageBounds(page: number, pageSize: number, query: PageQuery, setPage: (page: number) => void) {
  const lastPage = Math.max(0, Math.ceil((query.data?.pagination.total ?? 0) / pageSize) - 1);
  const outOfBounds = Boolean(query.data) && page > lastPage;
  const shouldCorrect = outOfBounds && !query.isPlaceholderData && !query.isError;

  useEffect(() => {
    if (shouldCorrect) setPage(lastPage);
  }, [shouldCorrect, lastPage, setPage]);

  return { correcting: outOfBounds && !query.isError, canShowPagination: Boolean(query.data) && !outOfBounds };
}
