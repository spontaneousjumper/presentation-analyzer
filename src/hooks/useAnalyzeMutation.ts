import { useMutation } from '@tanstack/react-query';
import { analyzePresentation } from '../lib/api';
import type { AnalyzeRequest, AnalyzeResponse } from '../types/analyzer';

export function useAnalyzeMutation() {
	return useMutation<AnalyzeResponse, Error, AnalyzeRequest>({
		mutationFn: analyzePresentation,
	});
}
