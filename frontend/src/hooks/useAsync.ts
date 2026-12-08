import { useCallback, useEffect, useState } from 'react';
// Callers memoize loader with useCallback and explicit dependencies.
export function useAsync<T>(loader: () => Promise<T>) {
  const [revision, setRevision] = useState(0);
  const [state, setState] = useState<{ loader: typeof loader; revision: number; data: T | null; error: string } | null>(null);
  useEffect(() => {
    let active = true;
    void loader().then(data => { if (active) setState({ loader, revision, data, error: '' }); }).catch((error: unknown) => {
      if (active) setState({ loader, revision, data: null, error: error instanceof Error ? error.message : 'Gagal memuat data.' });
    });
    return () => { active = false; };
  }, [loader, revision]);
  const refresh = useCallback(() => setRevision(value => value + 1), []);
  const loading = state?.loader !== loader || state?.revision !== revision;
  return { data: state?.data ?? null, error: loading ? '' : state?.error ?? '', loading, refresh };
}
