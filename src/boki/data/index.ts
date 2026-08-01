import { exam1 } from './exam1';
import { exam2 } from './exam2';
import { exam3 } from './exam3';
import type { Exam } from '../types';

export const exams: Exam[] = [exam1, exam2, exam3];

export function getExamById(id: string | undefined): Exam | undefined {
  return exams.find((e) => e.id === id);
}
