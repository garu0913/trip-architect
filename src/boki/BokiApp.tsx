import { Routes, Route, Link, useParams } from 'react-router-dom';
import { Calculator } from 'lucide-react';
import './boki.css';
import { BokiHome } from './pages/BokiHome';
import { BokiExam } from './pages/BokiExam';

function ExamRoute() {
  const { examId } = useParams();
  return <BokiExam key={examId} examId={examId ?? ''} />;
}

export function BokiApp() {
  return (
    <div className="boki-scope">
      <header className="bg-[var(--boki-header-bg)] text-[var(--boki-header-text)]">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 h-14 flex items-center">
          <Link to="/boki" className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-sm bg-[var(--boki-primary)] flex items-center justify-center">
              <Calculator size={15} className="text-white" />
            </div>
            <span className="text-sm font-medium tracking-wide">日商簿記3級 模擬試験</span>
          </Link>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<BokiHome />} />
        <Route path="exam/:examId" element={<ExamRoute />} />
      </Routes>
    </div>
  );
}
