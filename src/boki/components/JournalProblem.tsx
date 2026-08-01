import { ACCOUNT_GROUPS } from '../accounts';
import type { JournalQuestion } from '../types';
import { explainJournalQuestion, type JournalAnswer, type JournalLineInput } from '../grading';

function LineRows({
  lines,
  onChange,
  rowCorrect,
  submitted,
}: {
  lines: JournalLineInput[];
  onChange: (rows: JournalLineInput[]) => void;
  rowCorrect?: boolean[];
  submitted: boolean;
}) {
  function updateRow(idx: number, patch: Partial<JournalLineInput>) {
    const next = lines.map((r, i) => (i === idx ? { ...r, ...patch } : r));
    onChange(next);
  }

  return (
    <div className="space-y-1.5">
      {lines.map((row, idx) => {
        const filled = row.account && row.amount.trim() !== '';
        const ok = rowCorrect?.[idx];
        const stateClass = submitted && filled
          ? ok
            ? 'border-green-600/60 bg-green-50'
            : 'border-accent/60 bg-accent/5'
          : 'border-edge';
        return (
          <div key={idx} className={`flex gap-1.5 items-center border rounded-sm px-1.5 py-1 ${stateClass}`}>
            <select
              disabled={submitted}
              value={row.account}
              onChange={(e) => updateRow(idx, { account: e.target.value })}
              className="flex-1 min-w-0 bg-transparent text-xs sm:text-sm py-1 outline-none disabled:opacity-70"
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
              onChange={(e) => updateRow(idx, { amount: e.target.value })}
              className="w-20 sm:w-28 bg-transparent text-xs sm:text-sm py-1 text-right outline-none disabled:opacity-70"
            />
          </div>
        );
      })}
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
    <section className="card p-5 sm:p-7">
      <h2 className="font-display text-lg text-text mb-1">{heading}</h2>
      <p className="text-sm text-text-sub mb-6 whitespace-pre-wrap">{instructions}</p>

      <div className="space-y-5">
        {questions.map((q) => {
          const answer = answers[q.no];
          const explain = submitted ? explainJournalQuestion(q, answer) : undefined;
          return (
            <div key={q.no} className="border-t border-edge pt-4 first:border-t-0 first:pt-0">
              <div className="flex items-start gap-2 mb-3">
                <span className="badge badge-must shrink-0">問{q.no}</span>
                <p className="text-sm text-text leading-relaxed">{q.prompt}</p>
                {submitted && (
                  <span
                    className={`ml-auto shrink-0 text-xs px-2 py-0.5 rounded-sm ${
                      explain?.fullyCorrect
                        ? 'bg-green-100 text-green-700'
                        : 'bg-accent/10 text-accent'
                    }`}
                  >
                    {explain?.fullyCorrect ? '正解' : '不正解'}
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <div className="text-[11px] tracking-editorial text-text-muted mb-1">借方</div>
                  <LineRows
                    lines={answer.debit}
                    onChange={(rows) => onChangeAnswer(q.no, { ...answer, debit: rows })}
                    rowCorrect={explain?.debitRowCorrect}
                    submitted={submitted}
                  />
                </div>
                <div>
                  <div className="text-[11px] tracking-editorial text-text-muted mb-1">貸方</div>
                  <LineRows
                    lines={answer.credit}
                    onChange={(rows) => onChangeAnswer(q.no, { ...answer, credit: rows })}
                    rowCorrect={explain?.creditRowCorrect}
                    submitted={submitted}
                  />
                </div>
              </div>
              {submitted && !explain?.fullyCorrect && (
                <div className="mt-2 text-xs text-text-sub bg-base-sub p-2.5 rounded-sm">
                  <span className="font-medium text-text">解答：</span>
                  借）{q.debit.map((l) => `${l.account} ${l.amount.toLocaleString()}`).join('　')}
                  {'　　'}
                  貸）{q.credit.map((l) => `${l.account} ${l.amount.toLocaleString()}`).join('　')}
                  {q.explanation && <div className="mt-1">{q.explanation}</div>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
