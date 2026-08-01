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
        <p className="text-text-sub mb-4">試験が見つかりませんでした。</p>
        <Link to="/boki" className="btn-ghost inline-flex">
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

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-8 py-8 sm:py-12">
      <div className="flex items-center justify-between mb-6">
        <Link to="/boki" className="inline-flex items-center gap-1.5 text-sm text-text-sub hover:text-text transition-colors">
          <ArrowLeft size={15} />
          試験一覧
        </Link>
        <div className="flex items-center gap-3">
          {!submitted && (
            <span className={`text-sm font-medium tabular-nums ${isLowTime ? 'text-accent' : 'text-text-sub'}`}>
              残り {formatTime(secondsLeft)}
            </span>
          )}
          <button onClick={handleReset} className="btn-ghost text-xs">
            <RotateCcw size={13} />
            やり直す
          </button>
        </div>
      </div>

      <div className="mb-8">
        <h1 className="font-display text-xl sm:text-2xl text-text mb-1">{exam.title}</h1>
        <p className="text-sm text-text-sub">{exam.subtitle}</p>
      </div>

      {submitted && (
        <div className="card-elevated p-6 mb-8 animate-fade-in-scale">
          <div className="flex items-baseline gap-2 mb-3">
            <span className="font-display text-3xl text-text">{totalScore}</span>
            <span className="text-text-sub text-sm">/ 100点</span>
            <span
              className={`ml-3 text-xs px-2.5 py-1 rounded-sm ${
                totalScore >= 70 ? 'bg-green-100 text-green-700' : 'bg-accent/10 text-accent'
              }`}
            >
              {totalScore >= 70 ? '合格ライン到達' : '合格ラインまであと少し'}
            </span>
          </div>
          <div className="grid grid-cols-3 gap-3 text-xs text-text-sub">
            <div className="bg-base-sub rounded-sm p-2.5">
              <div className="text-text-muted mb-0.5">第1問</div>
              <div className="text-text font-medium">{journalScore.toFixed(1)} / {exam.journal.points}</div>
            </div>
            <div className="bg-base-sub rounded-sm p-2.5">
              <div className="text-text-muted mb-0.5">第2問</div>
              <div className="text-text font-medium">{p2Score.toFixed(1)} / {exam.problem2.points}</div>
            </div>
            <div className="bg-base-sub rounded-sm p-2.5">
              <div className="text-text-muted mb-0.5">第3問</div>
              <div className="text-text font-medium">{p3Score.toFixed(1)} / {exam.problem3.points}</div>
            </div>
          </div>
        </div>
      )}

      <div className="space-y-6">
        <JournalProblem
          heading={exam.journal.heading}
          instructions={exam.journal.instructions}
          questions={exam.journal.questions}
          answers={journalAnswers}
          onChangeAnswer={(no, answer) => setJournalAnswers((prev) => ({ ...prev, [no]: answer }))}
          submitted={submitted}
        />
        <TableProblem
          problem={exam.problem2}
          answers={p2Answers}
          onChangeAnswer={(id, value) => setP2Answers((prev) => ({ ...prev, [id]: value }))}
          submitted={submitted}
        />
        <TableProblem
          problem={exam.problem3}
          answers={p3Answers}
          onChangeAnswer={(id, value) => setP3Answers((prev) => ({ ...prev, [id]: value }))}
          submitted={submitted}
        />
      </div>

      {!submitted && (
        <div className="sticky bottom-4 mt-8 flex justify-center">
          <button onClick={() => setSubmitted(true)} className="btn-accent shadow-lg">
            採点する
          </button>
        </div>
      )}
    </div>
  );
}
