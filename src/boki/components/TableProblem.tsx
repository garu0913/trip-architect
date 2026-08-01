import type { TableProblem as TableProblemType } from '../types';
import { gradeTableProblem } from '../grading';

export function TableProblem({
  problem,
  answers,
  onChangeAnswer,
  submitted,
}: {
  problem: TableProblemType;
  answers: Record<string, string>;
  onChangeAnswer: (blankId: string, value: string) => void;
  submitted: boolean;
}) {
  const grade = submitted ? gradeTableProblem(problem, answers) : undefined;

  return (
    <section className="bg-[var(--boki-surface)] border border-[var(--boki-border)] rounded-sm p-5 sm:p-7">
      <div className="flex items-start justify-between gap-3 mb-1">
        <h2 className="text-lg font-bold text-[var(--boki-text)]">{problem.heading}</h2>
        {submitted && grade && (
          <span
            className={`shrink-0 text-xs px-2 py-0.5 rounded-sm ${
              grade.correctCount === grade.total
                ? 'bg-[var(--boki-correct-bg)] text-[var(--boki-correct)]'
                : 'bg-[var(--boki-incorrect-bg)] text-[var(--boki-incorrect)]'
            }`}
          >
            {grade.correctCount}/{grade.total} 正解
          </span>
        )}
      </div>
      <p className="text-sm text-[var(--boki-text-sub)] mb-4 whitespace-pre-wrap leading-relaxed">
        {problem.instructions}
      </p>

      {problem.wordBank && (
        <div className="flex flex-wrap gap-1.5 mb-4">
          {problem.wordBank.map((w) => (
            <span
              key={w}
              className="text-xs px-2 py-1 bg-[var(--boki-bg)] text-[var(--boki-text-sub)] rounded-sm border border-[var(--boki-border)]"
            >
              {w}
            </span>
          ))}
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full text-xs sm:text-sm border-collapse min-w-[420px]">
          <tbody>
            {problem.rows.map((row, ri) => (
              <tr key={ri}>
                {row.map((cell, ci) => {
                  if (cell.header) {
                    return (
                      <th
                        key={ci}
                        colSpan={cell.colSpan}
                        className={`border border-[var(--boki-border)] px-2 py-1.5 bg-[var(--boki-primary-soft)] font-medium text-[var(--boki-text-sub)] ${
                          cell.sub ? 'text-[11px]' : ''
                        } ${cell.align === 'right' ? 'text-right' : cell.align === 'left' ? 'text-left' : 'text-center'}`}
                      >
                        {cell.text}
                      </th>
                    );
                  }
                  if (cell.blank !== undefined) {
                    const ok = grade?.results[cell.blank];
                    const cellBg = submitted
                      ? ok
                        ? 'bg-[var(--boki-correct-bg)]'
                        : 'bg-[var(--boki-incorrect-bg)]'
                      : '';
                    return (
                      <td key={ci} colSpan={cell.colSpan} className={`border border-[var(--boki-border)] p-0.5 ${cellBg}`}>
                        <input
                          disabled={submitted}
                          type="text"
                          inputMode="decimal"
                          value={answers[cell.blank] ?? ''}
                          onChange={(e) => onChangeAnswer(cell.blank!, e.target.value)}
                          className="w-full min-w-[70px] px-1.5 py-1 text-right bg-transparent outline-none disabled:opacity-90"
                        />
                        {submitted && !ok && (
                          <div className="px-1.5 pb-1 text-[10px] text-right text-[var(--boki-incorrect)]">
                            正解：{problem.blanks.find((b) => b.id === cell.blank)?.answer.split('|')[0]}
                          </div>
                        )}
                      </td>
                    );
                  }
                  return (
                    <td
                      key={ci}
                      colSpan={cell.colSpan}
                      className={`border border-[var(--boki-border)] px-2 py-1.5 ${cell.bold ? 'font-semibold' : ''} ${
                        cell.sub ? 'bg-[var(--boki-bg)] text-[var(--boki-text-sub)]' : ''
                      } ${cell.align === 'right' ? 'text-right' : cell.align === 'left' ? 'text-left' : 'text-center'}`}
                    >
                      {cell.text}
                    </td>
                  );
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {submitted && problem.note && (
        <div className="mt-4 text-xs text-[var(--boki-text-sub)] bg-[var(--boki-bg)] p-3 rounded-sm leading-relaxed">
          <span className="font-semibold text-[var(--boki-text)]">解説：</span>
          {problem.note}
        </div>
      )}
    </section>
  );
}
