import type { AnalysisType } from '../types/analyzer';

export type AnalysisOption = {
	id: AnalysisType;
	title: string;
	description: string;
};

export const ANALYSIS_OPTIONS: AnalysisOption[] = [
	{
		id: 'structure',
		title: 'Структура',
		description:
			'Оценивает логическую последовательность, плотность текста и оформление.',
	},
	{
		id: 'visual',
		title: 'Визуальный анализ',
		description: 'Проверяет баланс изображений и текста на каждом слайде.',
	},
	{
		id: 'content',
		title: 'Контент',
		description:
			'Анализирует смысловую нагрузку, формирует сводку по всей презентации.',
	},
];

