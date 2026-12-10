import { useSearchParams } from 'react-router';

export function useCmsRecordDialog(detailParam: string, createParams: readonly string[]) {
  const [params, setParams] = useSearchParams();
  const selectedId = params.get(detailParam) || null;
  const createRequested = params.get('new') === '1' || createParams.some(key => Boolean(params.get(key)));
  const update = (mode?: 'new' | 'detail', id?: string) => {
    setParams(previous => {
      const next = new URLSearchParams(previous);
      for (const key of [detailParam, 'new', ...createParams]) next.delete(key);
      if (mode === 'detail' && id) next.set(detailParam, id);
      if (mode === 'new') next.set('new', '1');
      return next;
    }, { replace: true });
  };
  return {
    params,
    selectedId,
    createOpen: !selectedId && createRequested,
    openDetails: (id: string) => update('detail', id),
    openCreate: () => update('new'),
    close: () => update(),
  };
}
