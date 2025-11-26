type SpinnerProps = {
	size?: number;
	className?: string;
};

export function Spinner({ size = 18, className = '' }: SpinnerProps) {
	return (
		<svg
			className={`inline animate-spin ${className}`.trim()}
			width={size}
			height={size}
			viewBox='0 0 16 16'
		>
			<circle
				cx='8'
				cy='8'
				r='7'
				fill='none'
				stroke='#a3a3a3'
				strokeWidth='2'
				opacity='.2'
			/>
			<path
				d='M15 8a7 7 0 0 1-6 6.93'
				stroke='#6366f1'
				strokeWidth='2'
				fill='none'
				strokeLinecap='round'
			/>
		</svg>
	);
}

