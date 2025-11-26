import type { AnalyzeResponse } from '../types/analyzer';

export function ResultsPanel({ result }: { result: AnalyzeResponse | null }) {
	if (!result) {
		return (
			<p className='text-sm text-slate-500'>
				Запустите анализ, чтобы увидеть результат распознавания или ошибки.
			</p>
		);
	}

	// Отображение ошибок
	if (result.errors) {
		if (typeof result.errors === 'string') {
			return (
				<div className='border border-rose-200 bg-white text-rose-800 px-4 py-4 rounded text-sm'>
					<b>Ошибка анализа:</b>
					<br />
					{result.errors}
				</div>
			);
		}
		if (Array.isArray(result.errors)) {
			return (
				<div className='border border-rose-200 bg-white text-rose-800 px-4 py-4 rounded text-sm'>
					<b>Ошибка анализа:</b>
					<ul className='mt-2 list-disc pl-5'>
						{result.errors.map((err, idx) => (
							<li key={idx}>{String(err)}</li>
						))}
					</ul>
				</div>
			);
		}
		// Если объект
		return (
			<div className='border border-rose-200 bg-white text-rose-800 px-4 py-4 rounded text-sm'>
				<b>Ошибка анализа:</b>
				<pre className='mt-2 whitespace-pre-wrap break-all text-xs'>
					{JSON.stringify(result.errors, null, 2)}
				</pre>
			</div>
		);
	}

	// Отображение общего summary/result
	if (
		result.report &&
		!result.final_verdict?.toLocaleLowerCase().search('fallback')
	) {
		// if (Array.isArray(result.report)) {
		// 	return (
		// 		<div className='border border-green-200 bg-white text-emerald-900 px-4 py-4 rounded text-sm'>
		// 			<b>Сводка:</b>
		// 			<ul className='mt-2 list-disc pl-5'>
		// 				{result.report.map((item, idx) => (
		// 					<li key={idx}>{String(item)}</li>
		// 				))}
		// 			</ul>
		// 		</div>
		// 	);
		// }

		// если объект
		return (
			<div className='border border-green-200 bg-white text-emerald-900 px-5 py-4 rounded-md text-sm space-y-4 shadow-sm'>
				{(result.report.type == 'content_analysis' ||
					result.report.type == 'structure_analysis') && (
					<p>{result.report.summary}</p>
				)}

				{/* Рекомендации */}
				<div>
					<p className='font-semibold text-emerald-900 mb-1'>Рекомендации:</p>
					<ul className='list-disc pl-5 space-y-1'>
						{result.report.recommendations.map((el, idx) => {
							console.log(el);
							if (typeof el === 'string') {
								return <li key={idx}>{el}</li>;
							}

							if (typeof el === 'object' && Object.keys(el).length === 2) {
								return (
									<li key={idx}>
										Слайд {el.slide}: {el.text}
									</li>
								);
							}
							return null;
						})}
					</ul>
				</div>

				{/* Достоинства */}
				{result.report.strengths && (
					<div>
						<p className='font-semibold text-emerald-900 mb-1'>Достоинства:</p>
						<ul className='list-disc pl-5 space-y-1'>
							{result.report.strengths.map((el, idx) => (
								<li key={idx}>{el}</li>
							))}
						</ul>
					</div>
				)}
			</div>
		);
	}

	// fallback
	return (
		<div className='border border-blue-200 bg-white text-blue-700 px-4 py-4 rounded text-sm'>
			<b>Данные анализа:</b>
			<pre className='mt-2 whitespace-pre-wrap break-all text-xs'>
				{JSON.stringify(result, null, 2)}
			</pre>
		</div>
	);
}
