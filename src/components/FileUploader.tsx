import type { ChangeEvent } from 'react';

type FileUploaderProps = {
	file: File | null;
	onChange: (file: File | null) => void;
};

export function FileUploader({ file, onChange }: FileUploaderProps) {
	const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
		const nextFile = event.target.files?.[0] ?? null;
		onChange(nextFile);
	};

	return (
		<div className='space-y-3'>
			<label className='flex cursor-pointer flex-col items-center justify-center rounded border border-dashed border-slate-300 bg-white p-6 text-center transition hover:border-brand-500'>
				<input
					type='file'
					accept='application/pdf,.pdf'
					className='hidden'
					onChange={handleInputChange}
				/>
				<p className='text-base font-medium text-slate-900'>
					{file ? file.name : 'Перетащите PDF или нажмите для выбора'}
				</p>
				<p className='mt-1 text-sm text-slate-500'>
					{file
						? `Размер: ${(file.size / 1024 / 1024).toFixed(2)} МБ`
						: 'До 50 МБ'}
				</p>
			</label>
			{file ? (
				<button
					type='button'
					className='text-sm text-black p-1 hover:underline'
					onClick={() => onChange(null)}
				>
					Удалить файл
				</button>
			) : null}
		</div>
	);
}
