import type { AnalyzeRequest, AnalyzeResponse, Model } from '../types/analyzer';

const API_BASE_URL =
	(import.meta.env.VITE_API_BASE_URL
		? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
		: '') ?? '';

const apiPath = (path: string) => `${API_BASE_URL}${path}`;

/**
 * Converts a raw payload into a normalized object mapping page identifiers to arrays of strings.
 * - If the payload is not an object (null, number, string, etc.), returns an empty object.
 * - For each entry in the object:
 *   - If the value is an array, it stringifies each item and adds it to the result for the given page.
 *   - If the value is not an array, it stringifies the value and wraps it in an array for the given page.
 *
 * @param payload The raw pages data from the backend (possibly unknown shape).
 * @returns Record<string, string[]> Normalized pages mapping.
 */
const normalizePages = (payload: unknown): Record<string, string[]> => {
	if (!payload || typeof payload !== 'object') {
		// If payload is null or not an object, return an empty object
		return {};
	}

	// Iterate over key-value pairs and build the normalized object
	return Object.entries(payload as Record<string, unknown>).reduce<
		Record<string, string[]>
	>((acc, [page, value]) => {
		// If value is an array, convert each item to a string
		const list = Array.isArray(value)
			? value.map((item) => String(item))
			: // If value is not an array, just convert it to string and put in an array
			  [String(value)];
		acc[page] = list;
		return acc;
	}, {});
};

type ApiModel = {
	id: number | string;
	model_name: string;
	dev_level: string;
};

const normalizeModel = (apiModel: ApiModel): Model => {
	const modelStrengths = {
		hard: 'высокая точность',
		medium: 'средняя точность',
		light: 'низкая точность',
	};

	console.log(apiModel.model_name);
	console.log(String(apiModel.model_name).split('/')[1]);
	return {
		id: String(apiModel.id),
		name:
			String(apiModel.model_name).split('/')[1] || String(apiModel.model_name),
		strength: modelStrengths[apiModel.dev_level as keyof typeof modelStrengths],
	};
};

export type ModelsData = {
	vlmModels: Model[];
	llmModels: Model[];
};

export async function fetchModels(): Promise<ModelsData> {
	const [vlmResponse, llmResponse] = await Promise.all([
		fetch(apiPath('/api/models_vlm')),
		fetch(apiPath('/api/models_llm')),
	]);

	if (!vlmResponse.ok) {
		throw new Error('Не удалось загрузить список VLM моделей');
	}

	if (!llmResponse.ok) {
		throw new Error('Не удалось загрузить список LLM моделей');
	}

	const [vlmRawData, llmRawData] = await Promise.all([
		vlmResponse.json() as Promise<ApiModel[]>,
		llmResponse.json() as Promise<ApiModel[]>,
	]);

	return {
		vlmModels: vlmRawData.map(normalizeModel),
		llmModels: llmRawData.map(normalizeModel),
	};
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
