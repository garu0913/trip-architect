import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RotateCcw } from 'lucide-react';
import { getExamById } from '../data';
import { JournalProblem } from '../components/JournalProblem';
import { TableProblem } from '../components/TableProblem';
import {
  emptyJournalAnswer,
  gradeJournalQuestion,
  gradeTableProblem,
  type JournalAnswer,
} from '../grading';

function formatTime(totalSeconds: number) {
  const m = Math.max(0, Math.floor(totalSeconds / 60));
  const s = Math.max(0, totalSeconds % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}

type TabKey = 'p1' | 'p2' | 'p3';

export function BokiExam({ examId }: { examId: string }) {
  const exam = getExamById(examId);

  const [journalAnswers, setJournalAnswers] = useState<Record<number, JournalAnswer>>(() => {
    const init: Record<number, JournalAnswer> = {};
    exam?.journal.questions.forEach((q) => {
      init[q.no] = emptyJournalAnswer();
    });
    return init;
  });
  const [p2Answers, setP2Answers] = useState<Record<string, string>>({});
  const [p3Answers, setP3Answers] = useState<Record<string, string>>({});
  const [submitted, setSubmitted] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState((exam?.timeLimitMinutes ?? 60) * 60);
  const [activeTab, setActiveTab] = useState<TabKey>('p1');

  useEffect(() => {
    if (submitted || !exam) return;
    if (secondsLeft <= 0) {
      setSubmitted(true);
      return;
    }
    const t = setInterval(() => setSecondsLeft((s) => s - 1), 1000);
    return () => clearInterval(t);
  }, [submitted, secondsLeft, exam]);

  if (!exam) {
    return (
      <div className="max-w-3xl mx-auto px-6 py-16 text-center">
        <p className="text-[var(--boki-text-sub)] mb-4">試験が見つかりませんでした。</p>
        <Link to="/boki" className="text-[var(--boki-primary)] underline">
          一覧へ戻る
        </Link>
      </div>
    );
  }

  const pointsPerQuestion = exam.journal.points / exam.journal.questions.length;

  function handleReset() {
    const init: Record<number, JournalAnswer> = {};
    exam!.journal.questions.forEach((q) => {
      init[q.no] = emptyJournalAnswer();
    });
    setJournalAnswers(init);
    setP2Answers({});
    setP3Answers({});
    setSubmitted(false);
    setSecondsLeft(exam!.timeLimitMinutes * 60);
    setActiveTab('p1');
  }

  let totalScore = 0;
  let journalScore = 0;
  let p2Score = 0;
  let p3Score = 0;
  if (submitted) {
    for (const q of exam.journal.questions) {
      journalScore += gradeJournalQuestion(q, journalAnswers[q.no], pointsPerQuestion).score;
    }
    p2Score = gradeTableProblem(exam.problem2, p2Answers).score;
    p3Score = gradeTableProblem(exam.problem3, p3Answers).score;
    totalScore = Math.round(journalScore + p2Score + p3Score);
  }

  const isLowTime = secondsLeft <= 300 && !submitted;

  const tabs: { key: TabKey; label: string }[] = [
    { key: 'p1', label: '第1問' },
    { key: 'p2', label: '第2問' },
    { key: 'p3', label: '第3問' },
  ];

  return (
    <div className="max-w-4xl mx-auto pb-20">
      {/* Banner */}
      <div className="bg-[var(--boki-primary)] text-white px-4 sm:px-8 py-4">
        <div className="flex items-center justify-between mb-2">
          <Link to="/boki" className="inline-flex items-center gap-1.5 text-xs text-white/80 hover:text-white transition-colors">
            <ArrowLeft size={13} />
            試験一覧
          </Link>
          <button
            onClick={handleReset}
            className="inline-flex items-center gap-1 text-xs text-white/80 hover:text-white border border-white/40 rounded-sm px-2.5 py-1"
          >
            <RotateCcw size={12} />
            やり直す
          </button>
        </div>
        <h1 className="text-lg sm:text-xl font-bold">{exam.title}</h1>
        <p className="text-xs text-white/80">{exam.subtitle}</p>
      </div>

      <div className="px-4 sm:px-8 pt-5">
        {submitted && (
          <div className="bg-[var(--boki-surface)] border border-[var(--boki-border)] rounded-sm p-6 mb-5">
            <div className="flex items-baseline gap-2 mb-3">
              <span className="text-3xl font-bold text-[var(--boki-text)] tabular-nums">{totalScore}</span>
              <span className="text-[var(--boki-text-sub)] text-sm">/ 100点</span>
              <span
                className={`ml-3 text-xs px-2.5 py-1 rounded-sm ${
                  totalScore >= 70
                    ? 'bg-[var(--boki-correct-bg)] text-[var(--boki-correct)]'
                    : 'bg-[var(--boki-incorrect-bg)] text-white'
                }`}
              >
                {totalScore >= 70 ? '合格ライン到達' : '合格ラインまであと少し'}
              </span>
            </div>
            <div className="grid grid-cols-3 gap-3 text-xs text-[var(--boki-text-sub)]">
              <div className="bg-[var(--boki-bg)] rounded-sm p-2.5">
                <div className="text-[var(--boki-text-muted)] mb-0.5">第1問</div>
                <div className="text-[var(--boki-text)] font-medium tabular-nums">
                  {journalScore.toFixed(1)} / {exam.journal.points}
                </div>
              </div>
              <div className="bg-[var(--boki-bg)] rounded-sm p-2.5">
                <div className="text-[var(--boki-text-muted)] mb-0.5">第2問</div>
                <div className="text-[var(--boki-text)] font-medium tabular-nums">
                  {p2Score.toFixed(1)} / {exam.problem2.points}
                </div>
              </div>
              <div className="bg-[var(--boki-bg)] rounded-sm p-2.5">
                <div className="text-[var(--boki-text-muted)] mb-0.5">第3問</div>
                <div className="text-[var(--boki-text)] font-medium tabular-nums">
                  {p3Score.toFixed(1)} / {exam.problem3.points}
                </div>
              </div>
            </div>
          </div>
        )}

        {activeTab === 'p1' && (
          <JournalProblem
            heading={exam.journal.heading}
            instructions={exam.journal.instructions}
            questions={exam.journal.questions}
            answers={journalAnswers}
            onChangeAnswer={(no, answer) => setJournalAnswers((prev) => ({ ...prev, [no]: answer }))}
            submitted={submitted}
          />
        )}
        {activeTab === 'p2' && (
          <TableProblem
            problem={exam.problem2}
            answers={p2Answers}
            onChangeAnswer={(id, value) => setP2Answers((prev) => ({ ...prev, [id]: value }))}
            submitted={submitted}
          />
        )}
        {activeTab === 'p3' && (
          <TableProblem
            problem={exam.problem3}
            answers={p3Answers}
            onChangeAnswer={(id, value) => setP3Answers((prev) => ({ ...prev, [id]: value }))}
            submitted={submitted}
          />
        )}
      </div>

      {/* Bottom control bar: tabs + timer + submit, all in one, like a real CBT footer */}
      <div className="fixed bottom-0 left-0 right-0 bg-[var(--boki-text)] text-white z-20">
        <div className="max-w-4xl mx-auto px-2 sm:px-4 h-12 flex items-center justify-between gap-2">
          <div className="flex h-full">
            {tabs.map((t) => (
              <button
                key={t.key}
                data-active={activeTab === t.key}
                onClick={() => setActiveTab(t.key)}
                className="boki-tab h-full px-4 sm:px-6 text-sm font-medium"
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-4">
            {!submitted ? (
              <span className={`text-sm font-medium tabular-nums ${isLowTime ? 'text-red-300' : 'text-white/80'}`}>
                残り時間：{formatTime(secondsLeft)}
              </span>
            ) : (
              <span className="text-sm font-medium tabular-nums text-white/80">採点済み</span>
            )}
            {!submitted && (
              <button
                onClick={() => setSubmitted(true)}
                className="boki-btn-primary text-sm font-semibold px-4 sm:px-6 h-12"
              >
                試験終了
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
