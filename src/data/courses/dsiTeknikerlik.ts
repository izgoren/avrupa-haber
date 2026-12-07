import type { QuizQuestion } from '../../types';
import { DSI_TEKNIKERLIK_2018_QUESTIONS } from './dsiTeknikerlik2018';
import { DSI_TEKNIKERLIK_2009_QUESTIONS } from './dsiTeknikerlik2009';
import { DSI_TEKNIKERLIK_GYS_A_QUESTIONS } from './dsiTeknikerlikGysA';

export const DSI_TEKNIKERLIK_QUESTIONS: QuizQuestion[] = [
  ...DSI_TEKNIKERLIK_2018_QUESTIONS,
  ...DSI_TEKNIKERLIK_2009_QUESTIONS,
  ...DSI_TEKNIKERLIK_GYS_A_QUESTIONS,
];
