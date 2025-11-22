import type { ReactNode } from 'react';

type SectionCardProps = {
	title: string;
	description?: string;
	children: ReactNode;
	footer?: ReactNode;
};

export function SectionCard({
	title,
	description,
	children,
	footer,
}: SectionCardProps) {
	return (
		<section className='rounded-xl border border-slate-200 bg-white p-6'>
			<div className='mb-4 space-y-1'>
				<h2 className='text-lg font-semibold text-slate-900'>{title}</h2>
				{description ? (
					<p className='text-sm text-slate-500'>{description}</p>
				) : null}
			</div>
			<div className='space-y-3'>{children}</div>
			{footer ? <div className='mt-4'>{footer}</div> : null}
		</section>
	);
}
