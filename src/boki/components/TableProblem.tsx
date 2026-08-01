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
    <section>
      <div className="bg-[var(--boki-section-bar)] text-white px-4 py-2 text-sm font-semibold rounded-t-sm flex items-center justify-between">
        <span>{problem.heading}</span>
        {submitted && grade && (
          <span
            className={`shrink-0 text-xs px-2 py-0.5 rounded-sm ${
              grade.correctCount === grade.total ? 'bg-[var(--boki-correct-bg)] text-[var(--boki-correct)]' : 'bg-[var(--boki-incorrect-bg)] text-white'
            }`}
          >
            {grade.correctCount}/{grade.total} 正解
          </span>
        )}
      </div>
      <div className="bg-[var(--boki-surface)] border border-t-0 border-[var(--boki-border)] p-4 sm:p-6">
        <p className="text-sm text-[var(--boki-text-sub)] mb-2 whitespace-pre-wrap leading-relaxed">{problem.instructions}</p>
        <p className="text-xs text-[var(--boki-primary)] mb-4">※ 白い枠の入力欄に解答を入力してください。</p>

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
          <table className="w-full text-xs sm:text-sm border-collapse min-w-[420px] bg-[var(--boki-panel-bg)]">
            <tbody>
              {problem.rows.map((row, ri) => (
                <tr key={ri}>
                  {row.map((cell, ci) => {
                    if (cell.header) {
                      return (
                        <th
                          key={ci}
                          colSpan={cell.colSpan}
                          className={`border border-[var(--boki-panel-border)] px-2 py-1.5 bg-[var(--boki-section-bar)] text-white font-medium whitespace-nowrap ${
                            cell.sub ? 'text-[11px]' : ''
                          } ${cell.align === 'right' ? 'text-right' : cell.align === 'left' ? 'text-left' : 'text-center'}`}
                        >
                          {cell.text}
                        </th>
                      );
                    }
                    if (cell.blank !== undefined) {
                      const ok = grade?.results[cell.blank];
                      return (
                        <td key={ci} colSpan={cell.colSpan} className="border border-[var(--boki-panel-border)] p-1">
                          <input
                            disabled={submitted}
                            type="text"
                            inputMode="decimal"
                            value={answers[cell.blank] ?? ''}
                            onChange={(e) => onChangeAnswer(cell.blank!, e.target.value)}
                            data-graded={submitted ? 'true' : 'false'}
                            data-correct={ok ? 'true' : 'false'}
                            className="boki-answer w-full min-w-[70px] px-1.5 py-1.5 text-right outline-none disabled:cursor-default"
                          />
                          {submitted && !ok && (
                            <div className="px-1.5 pt-1 text-[10px] text-right text-[var(--boki-incorrect-bg)] font-medium">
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
                        className={`border border-[var(--boki-panel-border)] px-2 py-1.5 whitespace-nowrap ${cell.bold ? 'font-semibold' : ''} ${
                          cell.sub ? 'bg-[var(--boki-section-bar)] text-white' : 'text-[var(--boki-text)]'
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
      </div>
    </section>
  );
}
