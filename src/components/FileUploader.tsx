import { useState, type ChangeEvent, type DragEvent } from 'react';

type FileUploaderProps = {
	file: File | null;
	onChange: (file: File | null) => void;
	maxSizeMb?: number; // можно переопределить
};

export function FileUploader({
	file,
	onChange,
	maxSizeMb = 50,
}: FileUploaderProps) {
	const [isDragging, setIsDragging] = useState(false);
	const [error, setError] = useState<string | null>(null);

	const validateFile = (file: File | null): boolean => {
		if (!file) {
			setError('Файл не найден или повреждён');
			return false;
		}

		if (file.type !== 'application/pdf') {
			setError('Можно загрузить только PDF-файлы');
			return false;
		}

		const sizeMb = file.size / 1024 / 1024;
		if (sizeMb > maxSizeMb) {
			setError(`Файл слишком большой. Максимальный размер: ${maxSizeMb} МБ`);
			return false;
		}

		setError(null);
		return true;
	};

	// ----- Input
	const handleInputChange = (event: ChangeEvent<HTMLInputElement>) => {
		const nextFile = event.target.files?.[0] ?? null;

		if (validateFile(nextFile)) {
			onChange(nextFile);
		} else {
			onChange(null);
		}
	};

	// ----- Drag & Drop
	const handleDragOver = (event: DragEvent<HTMLLabelElement>) => {
		event.preventDefault();
		setIsDragging(true);
	};

	const handleDragLeave = (event: DragEvent<HTMLLabelElement>) => {
		event.preventDefault();
		setIsDragging(false);
	};

	const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
		event.preventDefault();
		setIsDragging(false);

		const droppedFile = event.dataTransfer.files?.[0] ?? null;

		if (validateFile(droppedFile)) {
			onChange(droppedFile);
		} else {
			onChange(null);
		}
	};

	return (
		<div className='space-y-3'>
			<label
				className={`flex cursor-pointer flex-col items-center justify-center rounded border border-dashed bg-white p-6 text-center transition 
          ${
						isDragging
							? 'border-brand-500 bg-brand-50'
							: 'border-slate-300 hover:border-brand-500'
					}
        `}
				onDragOver={handleDragOver}
				onDragEnter={handleDragOver}
				onDragLeave={handleDragLeave}
				onDrop={handleDrop}
			>
				<input
					type='file'
					accept='application/pdf'
					className='hidden'
					onChange={handleInputChange}
				/>

				<p className='text-base font-medium text-slate-900'>
					{file
						? file.name
						: isDragging
						? 'Отпустите файл здесь'
						: 'Перетащите PDF или нажмите для выбора'}
				</p>

				<p className='mt-1 text-sm text-slate-500'>
					{file
						? `Размер: ${(file.size / 1024 / 1024).toFixed(2)} МБ`
						: `До ${maxSizeMb} МБ`}
				</p>
			</label>

			{/* Ошибка */}
			{error && <p className='text-sm text-red-600'>{error}</p>}

			{/* Кнопка удаления */}
			{file ? (
				<button
					type='button'
					className='text-sm text-black p-1 hover:underline'
					onClick={() => {
						onChange(null);
						setError(null);
					}}
				>
					Удалить файл
				</button>
			) : null}
		</div>
	);
}
