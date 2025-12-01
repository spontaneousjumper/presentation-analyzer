import type { AnalysisType } from '../types/analyzer';

type CriteriaFormProps = {
	analysisType: AnalysisType;
	useRag: boolean;
	firstSlide: boolean;
	lastSlide: boolean;
	userContext: string;
	maxTokens: number;
	temperature: number;
	onChange: (
		next: Partial<Omit<CriteriaFormProps, 'analysisType' | 'onChange'>>
	) => void;
};

export function CriteriaForm({
	analysisType,
	useRag,
	firstSlide,
	lastSlide,
	userContext,
	maxTokens,
	temperature,
	onChange,
}: CriteriaFormProps) {
	if (analysisType === 'visual') {
		return (
			<p className='text-sm text-slate-500'>
				Для визуального анализа дополнительных параметров не требуется.
			</p>
		);
	}

	const showRagControls = analysisType === 'structure';
	const showContext = analysisType === 'structure';

	return (
		<div className='space-y-4'>
			<div className='grid gap-3 md:grid-cols-2'>
				{showRagControls ? (
					<label className='flex items-center gap-2 text-sm text-slate-700'>
						<input
							type='checkbox'
							className='h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500'
							checked={useRag}
							onChange={(event) => onChange({ useRag: event.target.checked })}
						/>
						Использовать RAG
					</label>
				) : null}
				<label className='flex items-center gap-2 text-sm text-slate-700'>
					<input
						type='checkbox'
						className='h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500'
						checked={firstSlide}
						onChange={(event) => onChange({ firstSlide: event.target.checked })}
					/>
					Анализировать первый слайд
				</label>
				<label className='flex items-center gap-2 text-sm text-slate-700'>
					<input
						type='checkbox'
						className='h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500'
						checked={lastSlide}
						onChange={(event) => onChange({ lastSlide: event.target.checked })}
					/>
					Анализировать последний слайд
				</label>
			</div>

			{showContext ? (
				<label className='block text-sm font-medium text-slate-700'>
					Контекст для модели
					<textarea
						className='mt-2 w-full rounded border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 disabled:placeholder:text-slate-300 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200'
						rows={3}
						disabled={!useRag}
						placeholder='Например: "Стиль Оренбургского государственного университета"'
						value={userContext}
						onChange={(event) => onChange({ userContext: event.target.value })}
					/>
				</label>
			) : null}

			<div className='grid gap-4 md:grid-cols-2'>
				<div>
					<label className='text-sm font-medium text-slate-700 block mb-1'>
						Max tokens
					</label>
					<div className='flex items-center gap-3'>
						<span className='text-xs text-slate-500'>{300}</span>
						<input
							type='range'
							min={300}
							max={2000}
							step={100}
							value={maxTokens}
							onChange={(e) =>
								onChange({ maxTokens: parseInt(e.target.value, 10) })
							}
							className='w-full accent-brand-600'
						/>
						<span className='text-xs text-slate-500'>{2000}</span>
					</div>
					<div className='text-xs text-right text-slate-700 mt-0.5'>
						Выбрано: <span className='font-mono'>{maxTokens}</span>
					</div>
				</div>
				<div>
					<label className='text-sm font-medium text-slate-700 block mb-1'>
						Temperature
						<span className='ml-1 text-xs text-slate-500'>
							(степень креативности)
						</span>
					</label>
					<div className='flex items-center gap-3'>
						<span className='text-xs text-slate-500'>0</span>
						<input
							type='range'
							min={0}
							max={0.9}
							step={0.05}
							value={temperature}
							onChange={(e) =>
								onChange({ temperature: parseFloat(e.target.value) })
							}
							className='flex-1 accent-brand-600'
						/>
						<span className='text-xs text-slate-500'>0.9</span>
					</div>
					<div className='text-xs text-right text-slate-700 mt-0.5'>
						Выбрано: <span className='font-mono'>{temperature}</span>
					</div>
				</div>
			</div>
		</div>
	);
}
