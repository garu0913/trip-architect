import { ACCOUNT_GROUPS } from '../accounts';
import type { JournalQuestion } from '../types';
import { explainJournalQuestion, type JournalAnswer, type JournalLineInput } from '../grading';

function LineCell({
  row,
  onChange,
  correct,
  submitted,
}: {
  row: JournalLineInput;
  onChange: (patch: Partial<JournalLineInput>) => void;
  correct?: boolean;
  submitted: boolean;
}) {
  const filled = row.account && row.amount.trim() !== '';
  const bg = submitted && filled ? (correct ? 'bg-[var(--boki-correct-bg)]' : 'bg-[var(--boki-incorrect-bg)]') : '';
  return (
    <td className={`border border-[var(--boki-border)] p-1 ${bg}`}>
      <div className="flex items-center gap-1">
        <select
          disabled={submitted}
          value={row.account}
          onChange={(e) => onChange({ account: e.target.value })}
          className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm py-1 outline-none disabled:opacity-80"
        >
          <option value="">科目を選択</option>
          {ACCOUNT_GROUPS.map((g) => (
            <optgroup key={g.label} label={g.label}>
              {g.accounts.map((a) => (
                <option key={a} value={a}>
                  {a}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <input
          disabled={submitted}
          type="text"
          inputMode="numeric"
          placeholder="金額"
          value={row.amount}
          onChange={(e) => onChange({ amount: e.target.value })}
          className="w-16 sm:w-24 bg-transparent text-xs sm:text-sm py-1 text-right outline-none disabled:opacity-80"
        />
      </div>
    </td>
  );
}

function QuestionGrid({
  answer,
  onChange,
  submitted,
  debitRowCorrect,
  creditRowCorrect,
}: {
  answer: JournalAnswer;
  onChange: (answer: JournalAnswer) => void;
  submitted: boolean;
  debitRowCorrect?: boolean[];
  creditRowCorrect?: boolean[];
}) {
  const rowCount = Math.max(answer.debit.length, answer.credit.length);

  function updateDebit(idx: number, patch: Partial<JournalLineInput>) {
    const next = answer.debit.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange({ ...answer, debit: next });
  }
  function updateCredit(idx: number, patch: Partial<JournalLineInput>) {
    const next = answer.credit.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange({ ...answer, credit: next });
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full border-collapse min-w-[380px]">
        <thead>
          <tr>
            <th className="border border-[var(--boki-border)] bg-[var(--boki-primary-soft)] text-[var(--boki-text-sub)] text-[11px] font-medium py-1 w-1/2">
              借方
            </th>
            <th className="border border-[var(--boki-border)] bg-[var(--boki-primary-soft)] text-[var(--boki-text-sub)] text-[11px] font-medium py-1 w-1/2">
              貸方
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rowCount }).map((_, idx) => (
            <tr key={idx}>
              <LineCell
                row={answer.debit[idx]}
                onChange={(p) => updateDebit(idx, p)}
                correct={debitRowCorrect?.[idx]}
                submitted={submitted}
              />
              <LineCell
                row={answer.credit[idx]}
                onChange={(p) => updateCredit(idx, p)}
                correct={creditRowCorrect?.[idx]}
                submitted={submitted}
              />
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export function JournalProblem({
  heading,
  instructions,
  questions,
  answers,
  onChangeAnswer,
  submitted,
}: {
  heading: string;
  instructions: string;
  questions: JournalQuestion[];
  answers: Record<number, JournalAnswer>;
  onChangeAnswer: (no: number, answer: JournalAnswer) => void;
  submitted: boolean;
}) {
  return (
    <section className="bg-[var(--boki-surface)] border border-[var(--boki-border)] rounded-sm p-5 sm:p-7">
      <h2 className="text-lg font-bold text-[var(--boki-text)] mb-1">{heading}</h2>
      <p className="text-sm text-[var(--boki-text-sub)] mb-6 whitespace-pre-wrap">{instructions}</p>

      <div className="space-y-6">
        {questions.map((q) => {
          const answer = answers[q.no];
          const explain = submitted ? explainJournalQuestion(q, answer) : undefined;
          return (
            <div key={q.no} className="border-t border-[var(--boki-border)] pt-4 first:border-t-0 first:pt-0">
              <div className="flex items-start gap-2 mb-2.5">
                <span className="shrink-0 text-xs font-semibold px-2 py-0.5 rounded-sm bg-[var(--boki-primary)] text-white">
                  問{q.no}
                </span>
                <p className="text-sm text-[var(--boki-text)] leading-relaxed">{q.prompt}</p>
                {submitted && (
                  <span
                    className={`ml-auto shrink-0 text-xs px-2 py-0.5 rounded-sm ${
                      explain?.fullyCorrect
                        ? 'bg-[var(--boki-correct-bg)] text-[var(--boki-correct)]'
                        : 'bg-[var(--boki-incorrect-bg)] text-[var(--boki-incorrect)]'
                    }`}
                  >
                    {explain?.fullyCorrect ? '正解' : '不正解'}
                  </span>
                )}
              </div>

              <QuestionGrid
                answer={answer}
                onChange={(a) => onChangeAnswer(q.no, a)}
                submitted={submitted}
                debitRowCorrect={explain?.debitRowCorrect}
                creditRowCorrect={explain?.creditRowCorrect}
              />

              {submitted && (
                <div className="mt-2 text-xs text-[var(--boki-text-sub)] bg-[var(--boki-bg)] p-2.5 rounded-sm leading-relaxed">
                  <div>
                    <span className="font-semibold text-[var(--boki-text)]">正解：</span>
                    借）{q.debit.map((l) => `${l.account} ${l.amount.toLocaleString()}`).join('　')}
                    {'　　'}
                    貸）{q.credit.map((l) => `${l.account} ${l.amount.toLocaleString()}`).join('　')}
                  </div>
                  {q.explanation && (
                    <div className="mt-1">
                      <span className="font-semibold text-[var(--boki-text)]">解説：</span>
                      {q.explanation}
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
