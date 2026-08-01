import type { JournalQuestion, TableProblem } from './types';

export function parseNumber(input: string): number | null {
  const cleaned = input.replace(/[,¥\s　]/g, '').trim();
  if (cleaned === '') return null;
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : null;
}

export function isBlankCorrect(userInput: string, answerDef: string): boolean {
  const userTrim = userInput.trim();
  if (userTrim === '') return false;
  const alts = answerDef.split('|').map((a) => a.trim());
  const userNum = parseNumber(userTrim);
  for (const alt of alts) {
    const altNum = parseNumber(alt);
    if (userNum !== null && altNum !== null) {
      if (userNum === altNum) return true;
    } else if (userTrim.replace(/\s/g, '') === alt.replace(/\s/g, '')) {
      return true;
    }
  }
  return false;
}

export interface JournalLineInput {
  account: string;
  amount: string;
}

export interface JournalAnswer {
  debit: JournalLineInput[];
  credit: JournalLineInput[];
}

export function emptyJournalAnswer(rows = 3): JournalAnswer {
  return {
    debit: Array.from({ length: rows }, () => ({ account: '', amount: '' })),
    credit: Array.from({ length: rows }, () => ({ account: '', amount: '' })),
  };
}

function matchLines(expected: { account: string; amount: number }[], userLines: JournalLineInput[]) {
  const remaining = expected.map((l) => ({ ...l }));
  let matched = 0;
  let filledCount = 0;
  for (const row of userLines) {
    if (!row.account || row.amount.trim() === '') continue;
    filledCount += 1;
    const amt = parseNumber(row.amount);
    if (amt === null) continue;
    const idx = remaining.findIndex((r) => r.account === row.account && r.amount === amt);
    if (idx !== -1) {
      matched += 1;
      remaining.splice(idx, 1);
    }
  }
  return { matched, filledCount };
}

export interface JournalGradeResult {
  matched: number;
  totalLines: number;
  fullyCorrect: boolean;
  score: number;
}

export function gradeJournalQuestion(
  question: JournalQuestion,
  answer: JournalAnswer,
  pointsPerQuestion: number,
): JournalGradeResult {
  const d = matchLines(question.debit, answer.debit);
  const c = matchLines(question.credit, answer.credit);
  const totalLines = question.debit.length + question.credit.length;
  const matched = d.matched + c.matched;
  const fullyCorrect =
    matched === totalLines &&
    d.filledCount === question.debit.length &&
    c.filledCount === question.credit.length;
  const score = (matched / totalLines) * pointsPerQuestion;
  return { matched, totalLines, fullyCorrect, score };
}

export interface JournalExplain {
  debitRowCorrect: boolean[];
  creditRowCorrect: boolean[];
  fullyCorrect: boolean;
}

function explainSide(expected: { account: string; amount: number }[], userLines: JournalLineInput[]): boolean[] {
  const remaining = expected.map((l) => ({ ...l }));
  return userLines.map((row) => {
    if (!row.account || row.amount.trim() === '') return false;
    const amt = parseNumber(row.amount);
    if (amt === null) return false;
    const idx = remaining.findIndex((r) => r.account === row.account && r.amount === amt);
    if (idx === -1) return false;
    remaining.splice(idx, 1);
    return true;
  });
}

export function explainJournalQuestion(question: JournalQuestion, answer: JournalAnswer): JournalExplain {
  const debitRowCorrect = explainSide(question.debit, answer.debit);
  const creditRowCorrect = explainSide(question.credit, answer.credit);
  const filledDebit = answer.debit.filter((r) => r.account && r.amount.trim() !== '').length;
  const filledCredit = answer.credit.filter((r) => r.account && r.amount.trim() !== '').length;
  const matchedDebit = debitRowCorrect.filter(Boolean).length;
  const matchedCredit = creditRowCorrect.filter(Boolean).length;
  const fullyCorrect =
    matchedDebit === question.debit.length &&
    matchedCredit === question.credit.length &&
    filledDebit === question.debit.length &&
    filledCredit === question.credit.length;
  return { debitRowCorrect, creditRowCorrect, fullyCorrect };
}

export interface TableGradeResult {
  results: Record<string, boolean>;
  correctCount: number;
  total: number;
  score: number;
}

export function gradeTableProblem(problem: TableProblem, answers: Record<string, string>): TableGradeResult {
  const results: Record<string, boolean> = {};
  let correctCount = 0;
  for (const b of problem.blanks) {
    const ok = isBlankCorrect(answers[b.id] ?? '', b.answer);
    results[b.id] = ok;
    if (ok) correctCount += 1;
  }
  const total = problem.blanks.length;
  const score = total === 0 ? 0 : (correctCount / total) * problem.points;
  return { results, correctCount, total, score };
}
