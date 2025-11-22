import { useQuery } from '@tanstack/react-query';
import { fetchModels } from '../lib/api';

export const modelsQueryKey = ['models'];

export function useModelsQuery() {
	return useQuery({
		queryKey: modelsQueryKey,
		queryFn: fetchModels,
	});
}
