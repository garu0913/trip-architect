export interface JournalLine {
  account: string;
  amount: number;
}

export interface JournalQuestion {
  no: number;
  prompt: string;
  debit: JournalLine[];
  credit: JournalLine[];
  explanation?: string;
}

export type CellAlign = 'left' | 'right' | 'center';

export interface TableCell {
  text?: string;
  blank?: string;
  align?: CellAlign;
  bold?: boolean;
  header?: boolean;
  sub?: boolean;
  colSpan?: number;
}

export interface BlankDef {
  id: string;
  answer: string;
}

export interface TableProblem {
  id: string;
  heading: string;
  instructions: string;
  wordBank?: string[];
  rows: TableCell[][];
  blanks: BlankDef[];
  points: number;
  note?: string;
}

export interface Exam {
  id: string;
  title: string;
  subtitle: string;
  timeLimitMinutes: number;
  journal: {
    heading: string;
    instructions: string;
    points: number;
    questions: JournalQuestion[];
  };
  problem2: TableProblem;
  problem3: TableProblem;
}
