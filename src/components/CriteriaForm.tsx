type CriteriaFormProps = {
	useRag: boolean;
	firstSlide: boolean;
	lastSlide: boolean;
	userContext: string;
	maxTokens: number;
	temperature: number;
	onChange: (next: Partial<Omit<CriteriaFormProps, 'onChange'>>) => void;
};

export function CriteriaForm({
	useRag,
	firstSlide,
	lastSlide,
	userContext,
	maxTokens,
	temperature,
	onChange,
}: CriteriaFormProps) {
	return (
		<div className='space-y-4'>
			<div className='grid gap-3 md:grid-cols-2'>
				<label className='flex items-center gap-2 text-sm text-slate-700'>
					<input
						type='checkbox'
						className='h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500'
						checked={useRag}
						onChange={(event) => onChange({ useRag: event.target.checked })}
					/>
					Использовать RAG-модель
				</label>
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

			<label className='block text-sm font-medium text-slate-700'>
				Контекст для модели
				<textarea
					className='mt-2 w-full rounded border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200'
					rows={3}
					placeholder='Например: "Стиль Оренбургского Государственного Университета"'
					value={userContext}
					onChange={(event) => onChange({ userContext: event.target.value })}
				/>
			</label>

			<div className='grid gap-4 md:grid-cols-2'>
				<label className='text-sm font-medium text-slate-700'>
					Max tokens
					<input
						type='number'
						min={500}
						max={4000}
						step={100}
						className='mt-2 w-full rounded border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200'
						value={maxTokens}
						onChange={(event) =>
							onChange({ maxTokens: Number.parseInt(event.target.value, 10) })
						}
					/>
				</label>
				<label className='text-sm font-medium text-slate-700'>
					Temperature
					<input
						type='number'
						min={0}
						max={1}
						step={0.1}
						className='mt-2 w-full rounded border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200'
						value={temperature}
						onChange={(event) =>
							onChange({
								temperature: Number.parseFloat(event.target.value || '0'),
							})
						}
					/>
				</label>
			</div>
		</div>
	);
}
