import type { AnalyzeResponse } from '../types/analyzer';

type ResultsPanelProps = {
	result: AnalyzeResponse | null;
	copyMessage: string | null;
	onCopyLink: () => void;
};

export function ResultsPanel({
	result,
	copyMessage,
	onCopyLink,
}: ResultsPanelProps) {
	if (!result) {
		return (
			<p className='text-sm text-slate-500'>
				Запустите анализ, чтобы увидеть ошибки по страницам.
			</p>
		);
	}

	const entries = Object.entries(result.pages).sort(([a], [b]) => {
		const numA = Number(a);
		const numB = Number(b);
		if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
			return numA - numB;
		}
		return a.localeCompare(b);
	});

	return (
		<div className='space-y-4'>
			<div className='flex flex-wrap items-center gap-3 border border-slate-200 bg-white px-4 py-3'>
				<div>
					<p className='text-xs font-semibold uppercase tracking-wide text-slate-500'>
						ID файла
					</p>
					<p className='font-mono text-lg text-slate-900'>{result.id}</p>
				</div>
				<button
					type='button'
					className='inline-flex items-center border border-brand-500 px-3 py-1 text-sm font-medium text-brand-700 rounded transition hover:bg-brand-50'
					onClick={onCopyLink}
				>
					Скопировать ссылку
				</button>
				{copyMessage ? (
					<span className='text-sm text-slate-500'>{copyMessage}</span>
				) : null}
			</div>

			{entries.length === 0 ? (
				<p className='border border-green-200 px-4 py-3 text-sm text-green-700 bg-white'>
					Ошибок не обнаружено по выбранным критериям.
				</p>
			) : (
				<div className='space-y-3'>
					{entries.map(([page, errors]) => (
						<div key={page} className='border border-slate-200 bg-white p-4'>
							<p className='text-sm font-semibold uppercase tracking-wide text-slate-500'>
								Страница {page}
							</p>
							<ul className='mt-2 list-disc space-y-1 pl-5 text-sm text-slate-700'>
								{errors.map((errorText, index) => (
									<li key={`${page}-${index}`}>{errorText}</li>
								))}
							</ul>
						</div>
					))}
				</div>
			)}
		</div>
	);
}
