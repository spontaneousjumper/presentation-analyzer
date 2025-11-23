import { useMemo, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { SectionCard } from '../components/SectionCard';
import { FileUploader } from '../components/FileUploader';
import { MethodSelector } from '../components/MethodSelector';
import { CriteriaForm } from '../components/CriteriaForm';
import { ResultsPanel } from '../components/ResultsPanel';
import { TipsList } from '../components/TipsList';
import { useModelsQuery } from '../hooks/useModelsQuery';
import { useAnalyzeMutation } from '../hooks/useAnalyzeMutation';
import type { AnalyzeResponse } from '../types/analyzer';

// SVG спиннер
function Spinner({ size = 18, className = '' }) {
	return (
		<svg
			className={'inline animate-spin ' + className}
			width={size}
			height={size}
			viewBox='0 0 16 16'
		>
			<circle
				cx='8'
				cy='8'
				r='7'
				fill='none'
				stroke='#a3a3a3'
				strokeWidth='2'
				opacity='.2'
			/>
			<path
				d='M15 8a7 7 0 0 1-6 6.93'
				stroke='#6366f1'
				strokeWidth='2'
				fill='none'
				strokeLinecap='round'
			/>
		</svg>
	);
}

type AnalyzerPageProps = {
	initialFileId?: string;
};

export function AnalyzerPage({ initialFileId }: AnalyzerPageProps) {
	const navigate = useNavigate();
	const { data: modelsData, isPending, error } = useModelsQuery();
	const { mutateAsync, isPending: isSubmitting } = useAnalyzeMutation();

	const vlmModels = useMemo(
		() => modelsData?.vlmModels ?? [],
		[modelsData?.vlmModels]
	);
	const llmModels = useMemo(
		() => modelsData?.llmModels ?? [],
		[modelsData?.llmModels]
	);

	const [state, setState] = useState({
		file: null as File | null,
		selectedVlmModelId: '',
		selectedLlmModelId: '',
		useRag: false,
		firstSlide: true,
		lastSlide: true,
		userContext: '',
		maxTokens: 2000,
		temperature: 0,
		analysisResult: initialFileId
			? { id: initialFileId, pages: {} }
			: (null as AnalyzeResponse | null),
		submitError: null as string | null,
		copyMessage: null as string | null,
	});

	// Вычисляем эффективные modelId: используем выбранные, если они валидны, иначе первые доступные
	const effectiveVlmModelId = useMemo(() => {
		if (
			state.selectedVlmModelId &&
			vlmModels.some((m) => String(m.id) === state.selectedVlmModelId)
		) {
			return state.selectedVlmModelId;
		}
		if (vlmModels.length > 0) {
			return String(vlmModels[0].id);
		}
		return '';
	}, [vlmModels, state.selectedVlmModelId]);

	const effectiveLlmModelId = useMemo(() => {
		if (
			state.selectedLlmModelId &&
			llmModels.some((m) => String(m.id) === state.selectedLlmModelId)
		) {
			return state.selectedLlmModelId;
		}
		if (llmModels.length > 0) {
			return String(llmModels[0].id);
		}
		return '';
	}, [llmModels, state.selectedLlmModelId]);

	const selectedVlmModelName = useMemo(() => {
		return vlmModels.find((model) => String(model.id) === effectiveVlmModelId)
			?.name;
	}, [vlmModels, effectiveVlmModelId]);

	const selectedLlmModelName = useMemo(() => {
		return llmModels.find((model) => String(model.id) === effectiveLlmModelId)
			?.name;
	}, [llmModels, effectiveLlmModelId]);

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
		setState((prev) => ({ ...prev, ...next }));
	};

	const handleSubmit = async () => {
		if (!state.file) {
			setState((prev) => ({
				...prev,
				submitError: 'Пожалуйста, прикрепите PDF-файл.',
			}));
			return;
		}

		if (!effectiveVlmModelId || !effectiveLlmModelId) {
			setState((prev) => ({
				...prev,
				submitError: 'Выберите VLM и LLM модели.',
			}));
			return;
		}

		setState((prev) => ({ ...prev, submitError: null, copyMessage: null }));

		try {
			// Используем VLM модель как основную (можно изменить логику при необходимости)
			const result = await mutateAsync({
				file: state.file,
				modelId: effectiveVlmModelId,
				useRag: state.useRag,
				firstSlide: state.firstSlide,
				lastSlide: state.lastSlide,
				userContext: state.userContext,
				maxTokens: state.maxTokens,
				temperature: state.temperature,
			});
			setState((prev) => ({ ...prev, analysisResult: result }));
			navigate({
				to: '/$fileId',
				params: { fileId: result.id },
			});
		} catch (error_) {
			setState((prev) => ({
				...prev,
				submitError:
					error_ instanceof Error ? error_.message : 'Непредвиденная ошибка',
			}));
		}
	};

	const handleClearResult = () => {
		setState((prev) => ({ ...prev, analysisResult: null }));
		navigate({ to: '/' });
	};

	const handleCopyLink = async () => {
		try {
			await navigator.clipboard.writeText(window.location.href);
			setState((prev) => ({ ...prev, copyMessage: 'Ссылка скопирована' }));
			setTimeout(
				() => setState((prev) => ({ ...prev, copyMessage: null })),
				2200
			);
		} catch {
			setState((prev) => ({ ...prev, copyMessage: 'Не удалось скопировать' }));
			setTimeout(
				() => setState((prev) => ({ ...prev, copyMessage: null })),
				2200
			);
		}
	};

	return (
		<div className='min-h-screen bg-linear-to-b from-slate-50 via-white to-slate-100 text-slate-900'>
			<div className='mx-auto flex max-w-6xl flex-col gap-8 px-4 py-12 lg:px-8'>
				<header className='space-y-3 text-center lg:text-left'>
					<p className='text-sm font-semibold uppercase tracking-[0.25em] text-brand-500'>
						Presentation Analyzer
					</p>
					<h1 className='text-3xl font-semibold text-slate-900 lg:text-4xl'>
						Проверка презентаций перед отправкой
					</h1>
					<p className='text-base text-slate-600 lg:text-lg'>
						Загрузите PDF, выберите способ анализа и получите сводку ошибок по
						каждому слайду.
					</p>
					{selectedVlmModelName || selectedLlmModelName ? (
						<div className='space-y-1 text-sm text-slate-500'>
							{selectedVlmModelName && (
								<p>VLM модель: {selectedVlmModelName}</p>
							)}
							{selectedLlmModelName && (
								<p>LLM модель: {selectedLlmModelName}</p>
							)}
						</div>
					) : null}
				</header>

				<main className='grid gap-6 lg:grid-cols-[2fr_1fr]'>
					<div className='space-y-6'>
						<SectionCard
							title='Файл презентации'
							description='Принимаются PDF-файлы до 50 МБ.'
						>
							<FileUploader
								file={state.file}
								onChange={(file) => setState((prev) => ({ ...prev, file }))}
							/>
						</SectionCard>

						<SectionCard
							title='Метод обработки'
							description='Методы загружаются с сервера и определяют стратегию анализа.'
						>
							{isPending ? (
								<div className='flex flex-col items-center gap-2 min-h-[42px] py-4 justify-center text-slate-500'>
									<Spinner size={22} />
									<span>Загрузка методов...</span>
								</div>
							) : (
								<div className='space-y-4'>
									<MethodSelector
										label='VLM модель'
										models={vlmModels}
										loading={false}
										error={error instanceof Error ? error.message : null}
										value={effectiveVlmModelId}
										onChange={(modelId) =>
											setState((prev) => ({
												...prev,
												selectedVlmModelId: modelId,
											}))
										}
									/>
									<MethodSelector
										label='LLM модель'
										models={llmModels}
										loading={false}
										error={error instanceof Error ? error.message : null}
										value={effectiveLlmModelId}
										onChange={(modelId) =>
											setState((prev) => ({
												...prev,
												selectedLlmModelId: modelId,
											}))
										}
									/>
								</div>
							)}
						</SectionCard>

						<SectionCard
							title='Критерии анализа'
							description='Настройте дополнительные параметры перед отправкой.'
						>
							<CriteriaForm
								useRag={state.useRag}
								firstSlide={state.firstSlide}
								lastSlide={state.lastSlide}
								userContext={state.userContext}
								maxTokens={state.maxTokens}
								temperature={state.temperature}
								onChange={handleCriteriaChange}
							/>
						</SectionCard>

						{state.submitError ? (
							<p className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700'>
								{state.submitError}
							</p>
						) : null}

						<div className='flex flex-wrap gap-3'>
							<button
								type='button'
								disabled={
									!state.file ||
									!effectiveVlmModelId ||
									!effectiveLlmModelId ||
									isSubmitting
								}
								className='inline-flex items-center justify-center rounded bg-brand-600 px-6 py-3 text-base font-semibold text-white transition hover:bg-brand-500 disabled:cursor-not-allowed disabled:bg-slate-300'
								onClick={handleSubmit}
							>
								{isSubmitting && <Spinner size={18} className='mr-2' />}
								{isSubmitting ? 'Запускаем анализ...' : 'Отправить на анализ'}
							</button>
							{state.analysisResult ? (
								<button
									type='button'
									className='text-sm font-medium text-slate-500 underline-offset-4 hover:text-slate-900 hover:underline'
									onClick={handleClearResult}
								>
									Очистить результат
								</button>
							) : null}
						</div>
					</div>

					<div className='space-y-6'>
						<SectionCard
							title='Результаты'
							description='Хеш-таблица ошибок появляется сразу после обработки.'
						>
							<ResultsPanel
								result={state.analysisResult}
								copyMessage={state.copyMessage}
								onCopyLink={handleCopyLink}
							/>
						</SectionCard>

						<SectionCard title='Подсказки'>
							<TipsList />
						</SectionCard>
					</div>
				</main>
			</div>
		</div>
	);
}
