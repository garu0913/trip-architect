import { useState } from 'react';
import { Routes, Route, Link, useParams } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { PasswordGate } from './components/PasswordGate';
import { BokiHome } from './pages/BokiHome';
import { BokiExam } from './pages/BokiExam';

const AUTH_KEY = 'boki_authed';

function ExamRoute() {
  const { examId } = useParams();
  return <BokiExam key={examId} examId={examId ?? ''} />;
}

export function BokiApp() {
  const [authed, setAuthed] = useState(() => localStorage.getItem(AUTH_KEY) === '1');

  if (!authed) {
    return (
      <PasswordGate
        onSuccess={() => {
          localStorage.setItem(AUTH_KEY, '1');
          setAuthed(true);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-base">
      <header className="border-b border-edge bg-surface">
        <div className="max-w-4xl mx-auto px-4 sm:px-8 h-14 flex items-center justify-between">
          <Link to="/boki" className="flex items-center gap-2.5">
            <div className="w-7 h-7 bg-dark-panel flex items-center justify-center">
              <span className="text-white text-[10px] font-medium tracking-editorial">簿記</span>
            </div>
            <span className="text-sm tracking-editorial text-text-sub">日商簿記3級 模擬試験</span>
          </Link>
          <button
            onClick={() => {
              localStorage.removeItem(AUTH_KEY);
              setAuthed(false);
            }}
            className="p-2 text-text-sub hover:text-text transition-colors"
            title="ログアウト"
          >
            <LogOut size={16} />
          </button>
        </div>
      </header>

      <Routes>
        <Route path="/" element={<BokiHome />} />
        <Route path="exam/:examId" element={<ExamRoute />} />
      </Routes>
    </div>
  );
}
