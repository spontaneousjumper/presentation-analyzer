import type { Model } from '../types/analyzer';

type MethodSelectorProps = {
	models: Model[];
	loading: boolean;
	error: string | null;
	value: string;
	onChange: (modelId: string) => void;
};

export function MethodSelector({
	models,
	loading,
	error,
	value,
	onChange,
}: MethodSelectorProps) {
	if (loading) {
		return <p className='text-sm text-slate-500'>Загружаем методы...</p>;
	}

	if (error) {
		return <p className='text-sm text-rose-600'>{error}</p>;
	}

	return (
		<div className='space-y-2'>
			<label className='text-sm font-medium text-slate-700'>
				Выберите модель
				<select
					className='mt-2 w-full rounded border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-brand-500 focus:ring-2 focus:ring-brand-200'
					value={value}
					onChange={(event) => onChange(event.target.value)}
					disabled={models.length === 0}
				>
					{models.map((model) => (
						<option key={model.id} value={model.id}>
							{model.name} · {model.strength}
						</option>
					))}
				</select>
			</label>
			{value ? (
				<p className='text-sm text-slate-500'>
					Активный метод:{' '}
					{models.find((model) => String(model.id) === value)?.name}
				</p>
			) : null}
		</div>
	);
}
