import type { AnalyzeRequest, AnalyzeResponse, Model } from '../types/analyzer';

const API_BASE_URL =
	(import.meta.env.VITE_API_BASE_URL
		? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
		: '') ?? '';

const apiPath = (path: string) => `${API_BASE_URL}${path}`;

const normalizePages = (payload: unknown): Record<string, string[]> => {
	if (!payload || typeof payload !== 'object') {
		return {};
	}

	return Object.entries(payload as Record<string, unknown>).reduce<
		Record<string, string[]>
	>((acc, [page, value]) => {
		const list = Array.isArray(value)
			? value.map((item) => String(item))
			: [String(value)];
		acc[page] = list;
		return acc;
	}, {});
};

export async function fetchModels(): Promise<Model[]> {
	const response = await fetch(apiPath('/api/models'));

	if (!response.ok) {
		throw new Error('Не удалось загрузить список моделей');
	}

	const data = (await response.json()) as Model[];
	return data;
}

export async function analyzePresentation(
	request: AnalyzeRequest
): Promise<AnalyzeResponse> {
	const params = new URLSearchParams({
		model_id: request.modelId,
		use_rag: String(request.useRag),
		user_context: request.userContext,
		first_slide: String(request.firstSlide),
		last_slide: String(request.lastSlide),
		max_tokens: String(request.maxTokens),
		temperature: String(request.temperature),
	});

	const formData = new FormData();
	formData.append('file', request.file);

	const endpoint = `${apiPath('/api/analyze/structure')}?${params.toString()}`;

	const response = await fetch(endpoint, {
		method: 'POST',
		body: formData,
	});

	if (!response.ok) {
		throw new Error('Не удалось выполнить анализ. Попробуйте снова.');
	}

	const data = (await response.json()) as Record<string, unknown>;
	const id = data.id ?? crypto.randomUUID();
	const pagesSource =
		data.pages ?? data.page_errors ?? data.result ?? data.errors ?? {};

	return {
		id: String(id),
		pages: normalizePages(pagesSource),
	};
}

export { apiPath, API_BASE_URL };
