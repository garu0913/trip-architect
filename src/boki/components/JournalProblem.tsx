import { ACCOUNT_GROUPS } from '../accounts';
import type { JournalQuestion } from '../types';
import { explainJournalQuestion, type JournalAnswer, type JournalLineInput } from '../grading';

function AccountSelect({
  value,
  onChange,
  submitted,
  correct,
}: {
  value: string;
  onChange: (v: string) => void;
  submitted: boolean;
  correct?: boolean;
}) {
  const filled = value !== '';
  return (
    <select
      disabled={submitted}
      value={value}
      onChange={(e) => onChange(e.target.value)}
      data-graded={submitted && filled ? 'true' : 'false'}
      data-correct={correct ? 'true' : 'false'}
      className="boki-answer w-full text-xs sm:text-sm py-1.5 px-1.5 outline-none disabled:cursor-default"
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
  );
}

function AmountInput({
  value,
  onChange,
  submitted,
  correct,
}: {
  value: string;
  onChange: (v: string) => void;
  submitted: boolean;
  correct?: boolean;
}) {
  const filled = value.trim() !== '';
  return (
    <input
      disabled={submitted}
      type="text"
      inputMode="numeric"
      placeholder="金額"
      value={value}
      onChange={(e) => onChange(e.target.value)}
      data-graded={submitted && filled ? 'true' : 'false'}
      data-correct={correct ? 'true' : 'false'}
      className="boki-answer w-full text-xs sm:text-sm py-1.5 px-1.5 text-right outline-none disabled:cursor-default"
    />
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
      <table className="w-full border-collapse min-w-[420px]">
        <thead>
          <tr>
            <th className="border border-[var(--boki-panel-border)] bg-[var(--boki-panel-bg)] text-[var(--boki-text-sub)] text-[11px] font-medium py-1.5 w-[30%]">
              借方科目
            </th>
            <th className="border border-[var(--boki-panel-border)] bg-[var(--boki-panel-bg)] text-[var(--boki-text-sub)] text-[11px] font-medium py-1.5 w-[20%]">
              金額
            </th>
            <th className="border border-[var(--boki-panel-border)] bg-[var(--boki-panel-bg)] text-[var(--boki-text-sub)] text-[11px] font-medium py-1.5 w-[30%]">
              貸方科目
            </th>
            <th className="border border-[var(--boki-panel-border)] bg-[var(--boki-panel-bg)] text-[var(--boki-text-sub)] text-[11px] font-medium py-1.5 w-[20%]">
              金額
            </th>
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rowCount }).map((_, idx) => (
            <tr key={idx} className="bg-[var(--boki-panel-bg)]">
              <td className="border border-[var(--boki-panel-border)] p-1">
                <AccountSelect
                  value={answer.debit[idx].account}
                  onChange={(v) => updateDebit(idx, { account: v })}
                  submitted={submitted}
                  correct={debitRowCorrect?.[idx]}
                />
              </td>
              <td className="border border-[var(--boki-panel-border)] p-1">
                <AmountInput
                  value={answer.debit[idx].amount}
                  onChange={(v) => updateDebit(idx, { amount: v })}
                  submitted={submitted}
                  correct={debitRowCorrect?.[idx]}
                />
              </td>
              <td className="border border-[var(--boki-panel-border)] p-1">
                <AccountSelect
                  value={answer.credit[idx].account}
                  onChange={(v) => updateCredit(idx, { account: v })}
                  submitted={submitted}
                  correct={creditRowCorrect?.[idx]}
                />
              </td>
              <td className="border border-[var(--boki-panel-border)] p-1">
                <AmountInput
                  value={answer.credit[idx].amount}
                  onChange={(v) => updateCredit(idx, { amount: v })}
                  submitted={submitted}
                  correct={creditRowCorrect?.[idx]}
                />
              </td>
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
    <section>
      <div className="bg-[var(--boki-section-bar)] text-white px-4 py-2 text-sm font-semibold rounded-t-sm">
        {heading}
      </div>
      <div className="bg-[var(--boki-surface)] border border-t-0 border-[var(--boki-border)] p-4 sm:p-6">
        <p className="text-sm text-[var(--boki-text-sub)] mb-2 whitespace-pre-wrap">{instructions}</p>
        <p className="text-xs text-[var(--boki-primary)] mb-5">
          ※ 白い枠の入力欄（プルダウン・金額欄）に解答を入力してください。
        </p>

        <div className="space-y-4">
          {questions.map((q) => {
            const answer = answers[q.no];
            const explain = submitted ? explainJournalQuestion(q, answer) : undefined;
            return (
              <div key={q.no} className="flex border border-[var(--boki-border)] rounded-sm overflow-hidden">
                <div className="shrink-0 w-9 flex items-start justify-center pt-3 bg-[var(--boki-primary)] text-white text-sm font-semibold">
                  {q.no}
                </div>
                <div className="flex-1 p-3 min-w-0">
                  <div className="flex items-start gap-2 mb-2.5">
                    <p className="text-sm text-[var(--boki-text)] leading-relaxed">{q.prompt}</p>
                    {submitted && (
                      <span
                        className={`ml-auto shrink-0 text-xs px-2 py-0.5 rounded-sm ${
                          explain?.fullyCorrect
                            ? 'bg-[var(--boki-correct-bg)] text-[var(--boki-correct)]'
                            : 'bg-[var(--boki-incorrect-bg)] text-white'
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
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
