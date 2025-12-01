import { SectionCard } from '../components/SectionCard';
import { FileUploader } from '../components/FileUploader';
import { MethodSelector } from '../components/MethodSelector';
import { CriteriaForm } from '../components/CriteriaForm';
import { ResultsPanel } from '../components/ResultsPanel';
import { TipsList } from '../components/TipsList';
import { AnalysisModeSelector } from '../components/AnalysisModeSelector';
import { Spinner } from '../components/Spinner';
import { useAnalyzerController } from '../hooks/useAnalyzerController';

export function AnalyzerPage() {
	const {
		state,
		isModelsLoading,
		modelsError,
		isSubmitting,
		vlmModels,
		llmModels,
		showVlmSelector,
		showLlmSelector,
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
		handleClearError,
		analysisOptions,
	} = useAnalyzerController();

	return (
		<div className='min-h-screen bg-linear-to-b from-slate-50 via-white to-slate-100 text-slate-900'>
			<div className='mx-auto flex max-w-7xl flex-col gap-8 px-4 py-12 lg:px-8'>
				<header className='space-y-3 text-left'>
					<h3 className='text-xl font-semibold text-slate-900 lg:text-2xl'>
						Загрузите PDF, выберите режим анализа и получите сводку по каждому
						слайду.
					</h3>
				</header>

				<main className='grid gap-6 lg:grid-cols-[5fr_3fr]'>
					<div className='space-y-6'>
						<SectionCard
							title='Файл презентации'
							description='Принимаются PDF-файлы до 50 МБ.'
						>
							<FileUploader file={state.file} onChange={handleFileChange} />
						</SectionCard>

						<SectionCard
							title='Метод обработки'
							description='Методы загружаются с сервера и определяют стратегию анализа.'
						>
							{isModelsLoading ? (
								<div className='flex flex-col items-center gap-2 min-h-[42px] py-4 justify-center text-slate-500'>
									<Spinner size={22} />
									<span>Загрузка методов...</span>
								</div>
							) : (
								<div className='space-y-6'>
									<AnalysisModeSelector
										options={analysisOptions}
										activeType={state.analysisType}
										onChange={handleAnalysisTypeChange}
									/>
									{showVlmSelector ? (
										<MethodSelector
											label='VLM модель'
											models={vlmModels}
											loading={false}
											error={
												modelsError instanceof Error
													? modelsError.message
													: null
											}
											value={effectiveVlmModelId}
											onChange={(modelId) => handleModelChange(modelId, 'vlm')}
										/>
									) : null}
									{showLlmSelector ? (
										<MethodSelector
											label='LLM модель'
											models={llmModels}
											loading={false}
											error={
												modelsError instanceof Error
													? modelsError.message
													: null
											}
											value={effectiveLlmModelId}
											onChange={(modelId) => handleModelChange(modelId, 'llm')}
										/>
									) : null}
								</div>
							)}
						</SectionCard>

						<SectionCard
							title='Критерии анализа'
							description='Настройте дополнительные параметры перед отправкой.'
						>
							<CriteriaForm
								analysisType={state.analysisType}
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
							<div className='rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3'>
								<div className='flex items-start gap-2'>
									<svg
										className='h-5 w-5 shrink-0 text-rose-600 mt-0.5'
										fill='none'
										viewBox='0 0 24 24'
										stroke='currentColor'
									>
										<path
											strokeLinecap='round'
											strokeLinejoin='round'
											strokeWidth={2}
											d='M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z'
										/>
									</svg>
									<div className='flex-1'>
										<p className='text-sm font-medium text-rose-800'>
											Ошибка при выполнении анализа
										</p>
										<p className='mt-1 text-sm text-rose-700'>
											{state.submitError}
										</p>
									</div>
									<button
										type='button'
										onClick={handleClearError}
										className='shrink-0 text-rose-600 hover:text-rose-800'
										aria-label='Закрыть'
									>
										<svg
											className='h-5 w-5'
											fill='none'
											viewBox='0 0 24 24'
											stroke='currentColor'
										>
											<path
												strokeLinecap='round'
												strokeLinejoin='round'
												strokeWidth={2}
												d='M6 18L18 6M6 6l12 12'
											/>
										</svg>
									</button>
								</div>
							</div>
						) : null}

						<div className='flex flex-wrap gap-3'>
							<button
								type='button'
								disabled={isSubmitDisabled}
								className='inline-flex items-center justify-center rounded bg-slate-600 px-6 py-3 text-base font-semibold text-white transition hover:bg-slate-500 disabled:cursor-not-allowed disabled:bg-slate-300'
								onClick={handleSubmit}
							>
								{isSubmitting && <Spinner size={18} className='mr-2' />}
								{isSubmitting ? 'Запускаем анализ...' : submitButtonLabel}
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
						<SectionCard title='Подсказки'>
							<TipsList />
						</SectionCard>

						<SectionCard title='Результаты'>
							<ResultsPanel result={state.analysisResult} />
						</SectionCard>
					</div>
				</main>
			</div>
		</div>
	);
}
