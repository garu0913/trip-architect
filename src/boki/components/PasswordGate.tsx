import { useState, type FormEvent } from 'react';
import { Lock } from 'lucide-react';

const CORRECT_PASSWORD = '260212066';

export function PasswordGate({ onSuccess }: { onSuccess: () => void }) {
  const [value, setValue] = useState('');
  const [error, setError] = useState(false);

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (value === CORRECT_PASSWORD) {
      setError(false);
      onSuccess();
    } else {
      setError(true);
    }
  }

  return (
    <div className="min-h-screen bg-base flex items-center justify-center px-6">
      <form
        onSubmit={handleSubmit}
        className="card-elevated w-full max-w-sm p-8 animate-fade-in-up"
      >
        <div className="w-12 h-12 rounded-full bg-dark-panel flex items-center justify-center mb-5">
          <Lock size={20} className="text-white" />
        </div>
        <h1 className="font-display text-xl text-text mb-1">日商簿記3級 模擬試験</h1>
        <p className="text-sm text-text-sub mb-6">パスワードを入力してください</p>
        <input
          type="password"
          inputMode="numeric"
          autoFocus
          className="input"
          placeholder="パスワード"
          value={value}
          onChange={(e) => {
            setValue(e.target.value);
            setError(false);
          }}
        />
        {error && (
          <p className="text-sm text-accent mt-2">パスワードが違います。もう一度お試しください。</p>
        )}
        <button type="submit" className="btn-primary w-full justify-center mt-5">
          入室する
        </button>
      </form>
    </div>
  );
}
