export type Model = {
	id: string;
	name: string;
	strength: string;
};

export type AnalysisType = 'structure' | 'visual' | 'content';

type BaseAnalyzeRequest = {
	file: File;
	modelId: string;
};

export type StructureAnalyzeRequest = BaseAnalyzeRequest & {
	type: 'structure';
	useRag: boolean;
	firstSlide: boolean;
	lastSlide: boolean;
	userContext: string;
	maxTokens: number;
	temperature: number;
};

export type ContentAnalyzeRequest = BaseAnalyzeRequest & {
	type: 'content';
	firstSlide: boolean;
	lastSlide: boolean;
	maxTokens: number;
	temperature: number;
};

export type VisualAnalyzeRequest = BaseAnalyzeRequest & {
	type: 'visual';
};

export type AnalyzeRequest =
	| StructureAnalyzeRequest
	| ContentAnalyzeRequest
	| VisualAnalyzeRequest;

export type WeaknessItem = {
	slide: number;
	text: string;
};

export type RecommendationItem = {
	slide: number;
	text: string;
};

export type BaseReport = {
	strengths: string[];
	weaknesses: Array<WeaknessItem | string>;
	recommendations: Array<RecommendationItem | string>;
};

export type ContentAnalysisReport = BaseReport & {
	type: 'content_analysis';
	main_topic: string;
	goal: string;
	summary: string;

	structure_quality: string;
	clarity_score: number;
	style: string;
	audience_level: string;
	quality_score: number;
	final_verdict: string;
	overall_quality_score: number;
};

export type StructureAnalysisReport = BaseReport & {
	type: 'structure_analysis';
	main_topic: string;
	summary: string;
	key_points: string[];
};

export type VisualAnalysisReport = BaseReport & {
	type: 'visual_analysis';
	design_style: string;
	quality_score: number;
	final_verdict: string;
};

export type AnalyzeResponse = {
	filename: string;
	total_slides: number;
	excluded_slides?: number[];
	rag_info?: string;
	final_verdict?: string;

	// Один из вариантов отчётов
	report?:
		| ContentAnalysisReport
		| VisualAnalysisReport
		| StructureAnalysisReport;

	// Для ошибок (например, ошибка для всего файла), массив либо сообщение
	errors?: string | string[] | Record<string, unknown>;

	// fallback при неожиданных ответах (либо pages либо summary либо ошибки)
	[key: string]: unknown;
};
