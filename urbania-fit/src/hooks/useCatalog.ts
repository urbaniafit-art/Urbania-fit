import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { getRepos } from '@/data/repositories';
import { buildCatalogIndex } from '@/engine';

/** Catálogo completo + índice por id, cacheado por react-query (no cambia salvo reinstalación de la app). */
export function useCatalog() {
  const query = useQuery({
    queryKey: ['catalog'],
    queryFn: () => getRepos().catalog.loadCatalog(),
    staleTime: Infinity,
  });

  const index = useMemo(() => (query.data ? buildCatalogIndex(query.data) : null), [query.data]);

  return { catalog: query.data ?? null, index, isLoading: query.isLoading, error: query.error };
}
