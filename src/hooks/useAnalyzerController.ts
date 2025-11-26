import { useMemo, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { ANALYSIS_OPTIONS } from '../constants/analysisOptions';
import type {
	AnalysisType,
	AnalyzeRequest,
	AnalyzeResponse,
} from '../types/analyzer';
import { useModelsQuery } from './useModelsQuery';
import { useAnalyzeMutation } from './useAnalyzeMutation';

type AnalyzerState = {
	analysisType: AnalysisType;
	file: File | null;
	selectedVlmModelId: string;
	selectedLlmModelId: string;
	useRag: boolean;
	firstSlide: boolean;
	lastSlide: boolean;
	userContext: string;
	maxTokens: number;
	temperature: number;
	analysisResult: AnalyzeResponse | null;
	submitError: string | null;
	copyMessage: string | null;
};

const INITIAL_STATE: AnalyzerState = {
	analysisType: 'structure',
	file: null,
	selectedVlmModelId: '',
	selectedLlmModelId: '',
	useRag: false,
	firstSlide: true,
	lastSlide: true,
	userContext: '',
	maxTokens: 2000,
	temperature: 0.4,
	analysisResult: null,
	submitError: null,
	copyMessage: null,
};

export function useAnalyzerController() {
	const navigate = useNavigate();
	const {
		data: modelsData,
		isPending: isModelsLoading,
		error: modelsError,
	} = useModelsQuery();
	const { mutateAsync, isPending: isSubmitting } = useAnalyzeMutation();

	const [state, setState] = useState<AnalyzerState>(() => {
		return {
			...INITIAL_STATE,
			analysisResult: null,
		};
	});

	const vlmModels = useMemo(
		() => modelsData?.vlmModels ?? [],
		[modelsData?.vlmModels]
	);
	const llmModels = useMemo(
		() => modelsData?.llmModels ?? [],
		[modelsData?.llmModels]
	);

	const effectiveVlmModelId = useMemo(() => {
		if (
			state.selectedVlmModelId &&
			vlmModels.some((model) => String(model.id) === state.selectedVlmModelId)
		) {
			return state.selectedVlmModelId;
		}
		return vlmModels.length > 0 ? String(vlmModels[0].id) : '';
	}, [vlmModels, state.selectedVlmModelId]);

	const effectiveLlmModelId = useMemo(() => {
		if (
			state.selectedLlmModelId &&
			llmModels.some((model) => String(model.id) === state.selectedLlmModelId)
		) {
			return state.selectedLlmModelId;
		}
		return llmModels.length > 0 ? String(llmModels[0].id) : '';
	}, [llmModels, state.selectedLlmModelId]);

	const selectedVlmModelName = useMemo(() => {
		return vlmModels.find((model) => String(model.id) === effectiveVlmModelId)
			?.name;
	}, [vlmModels, effectiveVlmModelId]);

	const selectedLlmModelName = useMemo(() => {
		return llmModels.find((model) => String(model.id) === effectiveLlmModelId)
			?.name;
	}, [llmModels, effectiveLlmModelId]);

	const activeAnalysisOption = useMemo(() => {
		return (
			ANALYSIS_OPTIONS.find((option) => option.id === state.analysisType) ??
			ANALYSIS_OPTIONS[0]
		);
	}, [state.analysisType]);

	const requiresVlmModel = state.analysisType === 'visual';
	const requiresLlmModel = state.analysisType !== 'visual';
	const showVlmSelector = requiresVlmModel;
	const showLlmSelector = requiresLlmModel;

	const isSubmitDisabled =
		!state.file ||
		(requiresVlmModel && !effectiveVlmModelId) ||
		(requiresLlmModel && !effectiveLlmModelId) ||
		isSubmitting;

	const submitButtonLabel =
		state.analysisType === 'structure'
			? 'Запустить структурный анализ'
			: state.analysisType === 'visual'
			? 'Запустить визуальный анализ'
			: 'Запустить анализ контента';

	const handleStateChange = (next: Partial<AnalyzerState>) => {
		setState((prev) => ({ ...prev, ...next }));
	};

	const handleFileChange = (file: File | null) => {
		handleStateChange({ file });
	};

	const handleAnalysisTypeChange = (analysisType: AnalysisType) => {
		handleStateChange({ analysisType });
	};

	const handleModelChange = (modelId: string, type: 'vlm' | 'llm') => {
		if (type === 'vlm') {
			handleStateChange({ selectedVlmModelId: modelId });
		} else {
			handleStateChange({ selectedLlmModelId: modelId });
		}
	};

	const handleCriteriaChange = (
		next: Partial<{
			useRag: boolean;
			firstSlide: boolean;
			lastSlide: boolean;
			userContext: string;
			maxTokens: number;
			temperature: number;
		}>
	) => {
		handleStateChange(next);
	};

	const handleSubmit = async () => {
		if (!state.file) {
			handleStateChange({
				submitError: 'Пожалуйста, прикрепите PDF-файл.',
			});
			return;
		}

		const targetModelId =
			state.analysisType === 'visual'
				? effectiveVlmModelId
				: effectiveLlmModelId;

		if (!targetModelId) {
			handleStateChange({
				submitError:
					state.analysisType === 'visual'
						? 'Выберите VLM модель.'
						: 'Выберите LLM модель.',
			});
			return;
		}

		handleStateChange({ submitError: null, copyMessage: null });

		try {
			let payload: AnalyzeRequest;

			if (state.analysisType === 'visual') {
				payload = {
					type: 'visual',
					file: state.file,
					modelId: targetModelId,
				};
			} else if (state.analysisType === 'content') {
				payload = {
					type: 'content',
					file: state.file,
					modelId: targetModelId,
					firstSlide: state.firstSlide,
					lastSlide: state.lastSlide,
					maxTokens: state.maxTokens,
					temperature: state.temperature,
				};
			} else {
				payload = {
					type: 'structure',
					file: state.file,
					modelId: targetModelId,
					useRag: state.useRag,
					firstSlide: state.firstSlide,
					lastSlide: state.lastSlide,
					userContext: state.userContext,
					maxTokens: state.maxTokens,
					temperature: state.temperature,
				};
			}

			const result = await mutateAsync(payload);
			handleStateChange({ analysisResult: result });
		} catch (error) {
			handleStateChange({
				submitError:
					error instanceof Error ? error.message : 'Непредвиденная ошибка',
			});
		}
	};

	const handleClearResult = () => {
		handleStateChange({ analysisResult: null });
		navigate({ to: '/' });
	};

	const handleCopyLink = async () => {
		try {
			await navigator.clipboard.writeText(window.location.href);
			handleStateChange({ copyMessage: 'Ссылка скопирована' });
			setTimeout(() => handleStateChange({ copyMessage: null }), 2200);
		} catch {
			handleStateChange({ copyMessage: 'Не удалось скопировать' });
			setTimeout(() => handleStateChange({ copyMessage: null }), 2200);
		}
	};

	const handleClearError = () => {
		handleStateChange({ submitError: null });
	};

	return {
		state,
		isModelsLoading,
		modelsError,
		isSubmitting,
		vlmModels,
		llmModels,
		selectedVlmModelName,
		selectedLlmModelName,
		showVlmSelector,
		showLlmSelector,
		activeAnalysisOption,
		effectiveVlmModelId,
		effectiveLlmModelId,
		isSubmitDisabled,
		submitButtonLabel,
		handleFileChange,
		handleAnalysisTypeChange,
		handleModelChange,
		handleCriteriaChange,
		handleSubmit,
		handleClearResult,
		handleCopyLink,
		handleClearError,
		analysisOptions: ANALYSIS_OPTIONS,
	};
}
