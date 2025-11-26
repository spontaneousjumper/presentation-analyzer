import type { AnalysisOption } from '../constants/analysisOptions';
import type { AnalysisType } from '../types/analyzer';

type AnalysisModeSelectorProps = {
	options: AnalysisOption[];
	activeType: AnalysisType;
	onChange: (type: AnalysisType) => void;
};

export function AnalysisModeSelector({
	options,
	activeType,
	onChange,
}: AnalysisModeSelectorProps) {
	return (
		<div className='space-y-2'>
			<p className='text-sm font-medium text-slate-700'>Выберите тип анализа</p>
			<div className='flex flex-wrap gap-2'>
				{options.map((option) => {
					const isActive = option.id === activeType;
					return (
						<button
							type='button'
							key={option.id}
							onClick={() => onChange(option.id)}
							className={`rounded-full border px-4 py-2 text-sm font-medium transition ${
								isActive
									? 'border-brand-500 bg-brand-50 text-brand-700'
									: 'border-slate-200 text-slate-600 hover:border-slate-300'
							}`}
						>
							{option.title}
						</button>
					);
				})}
			</div>
			<p className='text-xs text-slate-500'>
				{options.find((option) => option.id === activeType)?.description}
			</p>
		</div>
	);
}

