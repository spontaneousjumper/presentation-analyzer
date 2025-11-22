export type Model = {
	id: string;
	name: string;
	strength: string;
};

export type AnalyzeOptions = {
	modelId: string;
	useRag: boolean;
	firstSlide: boolean;
	lastSlide: boolean;
	userContext: string;
	maxTokens: number;
	temperature: number;
};

export type AnalyzeRequest = AnalyzeOptions & {
	file: File;
};

export type AnalyzeResponse = {
	id: string;
	pages: Record<string, string[]>;
};
