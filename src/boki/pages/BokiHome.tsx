import { Link } from 'react-router-dom';
import { BookOpen, Clock, ChevronRight } from 'lucide-react';
import { exams } from '../data';

export function BokiHome() {
  return (
    <div className="max-w-3xl mx-auto px-6 sm:px-10 py-10 sm:py-14">
      <div className="mb-10 animate-fade-in-up">
        <div className="flex items-center gap-2 text-text-muted text-xs tracking-editorial mb-3">
          <BookOpen size={14} />
          <span>NET-EXAM STYLE PRACTICE</span>
        </div>
        <h1 className="font-display text-2xl sm:text-3xl text-text mb-3">
          日商簿記3級 模擬試験
        </h1>
        <p className="text-sm text-text-sub leading-relaxed">
          ネット試験（CBT方式）を想定した形式の模擬試験です。第1問（仕訳・60点）、第2問（10点）、第3問（精算表・財務諸表など・30点）の全100点構成で、提出すると自動採点と解説が表示されます。
          合格ラインの目安は70点です。
        </p>
      </div>

      <div className="space-y-3">
        {exams.map((exam, i) => (
          <Link
            key={exam.id}
            to={`exam/${exam.id}`}
            className="card-trip flex items-center justify-between p-5 stagger-child"
            style={{ animationDelay: `${i * 0.05}s` }}
          >
            <div>
              <h2 className="font-display text-base text-text mb-1">{exam.title}</h2>
              <p className="text-xs text-text-sub">{exam.subtitle}</p>
              <div className="flex items-center gap-1.5 text-[11px] text-text-muted mt-2">
                <Clock size={12} />
                <span>制限時間 {exam.timeLimitMinutes}分／100点満点</span>
              </div>
            </div>
            <ChevronRight size={18} className="text-text-muted shrink-0" />
          </Link>
        ))}
      </div>
    </div>
  );
}
