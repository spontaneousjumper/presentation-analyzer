import type { AnalyzeRequest, AnalyzeResponse, Model } from '../types/analyzer';

const API_BASE_URL =
	(import.meta.env.VITE_API_BASE_URL
		? String(import.meta.env.VITE_API_BASE_URL).replace(/\/$/, '')
		: '') ?? '';

const apiPath = (path: string) => `${API_BASE_URL}${path}`;

type ApiModel = {
	id: number | string;
	model_name: string;
	dev_level: string;
};

const normalizeModel = (apiModel: ApiModel): Model => {
	const modelStrengths: Record<string, string> = {
		hard: 'высокая точность',
		medium: 'средняя точность',
		light: 'низкая точность',
	};

	console.log(
		String(apiModel.model_name).split('/')[1],
		String(apiModel.model_name),
		String(apiModel.model_name).split('/')[1] || String(apiModel.model_name)
	);

	return {
		id: String(apiModel.id),
		name:
			String(apiModel.model_name).split('/')[1] || String(apiModel.model_name),
		strength: modelStrengths[apiModel.dev_level] ?? apiModel.dev_level,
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

	console.log(vlmRawData, llmRawData);

	return {
		vlmModels: vlmRawData.map(normalizeModel),
		llmModels: llmRawData.map(normalizeModel),
	};
}

type ApiErrorResponse = {
	detail?:
		| string
		| Array<{ loc: (string | number)[]; msg: string; type: string }>;
	message?: string;
	error?: string;
};

const parseApiError = async (response: Response): Promise<string> => {
	try {
		const contentType = response.headers.get('content-type');
		if (contentType?.includes('application/json')) {
			const errorData = (await response.json()) as ApiErrorResponse;

			// FastAPI validation errors (422)
			if (errorData.detail) {
				if (Array.isArray(errorData.detail)) {
					const messages = errorData.detail.map(
						(err) => `${err.loc.join('.')}: ${err.msg}`
					);
					return `Ошибка валидации: ${messages.join(', ')}`;
				}
				return String(errorData.detail);
			}

			// Generic error messages
			if (errorData.message) {
				return errorData.message;
			}
			if (errorData.error) {
				return errorData.error;
			}
		}
	} catch {
		// If parsing fails, fall through to status-based message
	}

	// Fallback to status-based messages
	switch (response.status) {
		case 400:
			return 'Неверный запрос. Проверьте параметры и попробуйте снова.';
		case 413:
			return 'Файл слишком большой. Максимальный размер: 50 МБ.';
		case 422:
			return 'Ошибка валидации данных. Проверьте введённые параметры.';
		case 500:
			return 'Внутренняя ошибка сервера. Попробуйте позже.';
		case 503:
			return 'Сервис временно недоступен. Попробуйте позже.';
		default:
			return `Ошибка ${response.status}: ${
				response.statusText || 'Не удалось выполнить анализ'
			}`;
	}
};

export async function analyzePresentation(
	request: AnalyzeRequest
): Promise<AnalyzeResponse> {
	// Validate file size (50 MB limit)
	const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB in bytes
	if (request.file.size > MAX_FILE_SIZE) {
		throw new Error('Файл слишком большой. Максимальный размер: 50 МБ.');
	}

	// Validate file type - check both MIME type and extension
	const fileName = request.file.name.toLowerCase();
	const isPdfExtension = fileName.endsWith('.pdf');
	const isPdfMimeType =
		request.file.type === 'application/pdf' || request.file.type === ''; // Some browsers may not set MIME type

	if (!isPdfExtension && !isPdfMimeType) {
		throw new Error(
			'Поддерживаются только PDF-файлы. Выберите файл с расширением .pdf'
		);
	}

	if (request.file.size === 0) {
		throw new Error('Файл пустой. Выберите другой файл.');
	}

	const formData = new FormData();
	formData.append('file', request.file);

	const params = new URLSearchParams();
	let path = '';
	let reportType = '';
	console.log(reportType);

	const appendCommonParams = () => {
		params.set('model_id', request.modelId);
	};

	if (request.type === 'structure') {
		path = '/api/analyze/structure';
		reportType = 'structure_analysis';
		appendCommonParams();
		params.set('use_rag', String(request.useRag));
		params.set('first_slide', String(request.firstSlide));
		params.set('last_slide', String(request.lastSlide));
		params.set('max_tokens', String(request.maxTokens));
		params.set('temperature', String(request.temperature));
		if (request.userContext.trim()) {
			params.set('user_context', request.userContext);
		}
	} else if (request.type === 'visual') {
		path = '/api/analyze/visual';
		reportType = 'visual_analysis';
		appendCommonParams();
	} else if (request.type === 'content') {
		path = '/api/analyze/content';
		reportType = 'content_analysis';
		appendCommonParams();
		params.set('first_slide', String(request.firstSlide));
		params.set('last_slide', String(request.lastSlide));
		params.set('max_tokens', String(request.maxTokens));
		params.set('temperature', String(request.temperature));
	} else {
		throw new Error('Неизвестный тип анализа');
	}

	const endpoint = `${apiPath(path)}?${params.toString()}`;

	let response: Response;
	try {
		response = await fetch(endpoint, {
			method: 'POST',
			body: formData,
		});
	} catch (error) {
		if (error instanceof TypeError && error.message.includes('fetch')) {
			throw new Error(
				'Не удалось подключиться к серверу. Проверьте подключение к интернету.'
			);
		}
		throw new Error('Ошибка сети при отправке запроса.');
	}

	if (!response.ok) {
		const errorMessage = await parseApiError(response);
		throw new Error(errorMessage);
	}

	let data: AnalyzeResponse;
	try {
		data = (await response.json()) as AnalyzeResponse;
	} catch {
		throw new Error('Не удалось прочитать ответ от сервера.');
	}
	console.log(data);

	if (data.report) {
		data.report.type = reportType as
			| 'content_analysis'
			| 'visual_analysis'
			| 'structure_analysis';
		return data;
	}
	// if(data.)

	throw new Error('Не удалось прочитать ответ от сервера.');
}

export { apiPath, API_BASE_URL };
