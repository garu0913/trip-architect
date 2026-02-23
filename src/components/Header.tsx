import { useRef } from 'react';
import { Link } from 'react-router-dom';
import {
    ChevronDown,
    Download,
    Upload,
    Menu,
    X,
    Share2,
} from 'lucide-react';
import { useTripStore } from '../store';

export function Header({
    sidebarOpen,
    onToggleSidebar,
}: {
    sidebarOpen: boolean;
    onToggleSidebar: () => void;
}) {
    const { trips, activeTripId, setActiveTrip, exportAllData, importData } =
        useTripStore();
    const activeTrip = trips.find((t) => t.id === activeTripId);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleExport = () => {
        const data = exportAllData();
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'trip-architect-data.json';
        a.click();
        URL.revokeObjectURL(url);
    };

    const handleImport = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (ev) => {
            const text = ev.target?.result as string;
            importData(text);
        };
        reader.readAsText(file);
        e.target.value = '';
    };

    const handleShare = () => {
        if (!activeTripId) return;
        const shareUrl = `${window.location.protocol}//${window.location.host}/share/${activeTripId}`;

        if (navigator.clipboard && window.isSecureContext) {
            navigator.clipboard.writeText(shareUrl)
                .then(() => alert('共有リンクをクリップボードにコピーしました！\n' + shareUrl))
                .catch(err => console.error('Failed to copy link:', err));
        } else {
            // HTTPSでない環境（ローカルIPアドレスでのスマホアクセスなど）向けの代替手段
            try {
                const textArea = document.createElement("textarea");
                textArea.value = shareUrl;
                // 画面外に配置
                textArea.style.position = "absolute";
                textArea.style.left = "-999999px";
                document.body.prepend(textArea);
                textArea.select();
                const successful = document.execCommand('copy');
                textArea.remove();

                if (successful) {
                    alert('共有リンクをクリップボードにコピーしました！\n' + shareUrl);
                } else {
                    prompt('端末の制限により自動コピーできませんでした。以下のリンクをご自身でコピーしてください。', shareUrl);
                }
            } catch (error) {
                console.error('Fallback copy failed', error);
                prompt('端末の制限により自動コピーできませんでした。以下のリンクをご自身でコピーしてください。', shareUrl);
            }
        }
    };

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-surface/95 backdrop-blur-sm border-b border-edge">
            <div className="flex items-center justify-between h-16 px-6">
                {/* Left: Hamburger + Logo */}
                <div className="flex items-center gap-4">
                    <button
                        onClick={onToggleSidebar}
                        className="lg:hidden p-2 text-text-sub hover:text-text transition-colors duration-300"
                    >
                        {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
                    </button>

                    <Link to="/" className="flex items-center gap-3 group">
                        <div className="w-8 h-8 bg-dark-panel flex items-center justify-center">
                            <span className="text-white text-xs font-medium tracking-editorial">
                                TA
                            </span>
                        </div>
                        <span className="hidden sm:block text-sm tracking-editorial text-text-sub group-hover:text-text transition-colors duration-300">
                            TRIP ARCHITECT
                        </span>
                    </Link>
                </div>

                {/* Center: Trip Selector */}
                <div className="flex-1 flex justify-center max-w-md mx-8">
                    {trips.length > 0 && (
                        <div className="relative w-full max-w-xs">
                            <select
                                value={activeTripId || ''}
                                onChange={(e) => setActiveTrip(e.target.value || null)}
                                className="w-full appearance-none bg-transparent border-b border-edge py-2 pr-8 text-sm text-center font-display text-text focus:border-accent focus:outline-none transition-colors duration-300 cursor-pointer"
                            >
                                <option value="">旅行を選択</option>
                                {trips.map((trip) => (
                                    <option key={trip.id} value={trip.id}>
                                        {trip.title}
                                    </option>
                                ))}
                            </select>
                            <ChevronDown
                                size={14}
                                className="absolute right-0 top-1/2 -translate-y-1/2 text-text-sub pointer-events-none"
                            />
                        </div>
                    )}

                    {trips.length === 0 && (
                        <span className="text-xs tracking-editorial text-text-muted">
                            NO TRIPS YET
                        </span>
                    )}
                </div>

                {/* Right: Actions */}
                <div className="flex items-center gap-1">
                    {activeTripId && (
                        <button
                            onClick={handleShare}
                            className="p-2.5 text-text-sub hover:text-accent transition-colors duration-300"
                            title="共有リンクをコピー"
                        >
                            <Share2 size={16} />
                        </button>
                    )}
                    <button
                        onClick={handleExport}
                        className="p-2.5 text-text-sub hover:text-text transition-colors duration-300"
                        title="エクスポート"
                    >
                        <Download size={16} />
                    </button>
                    <button
                        onClick={handleImport}
                        className="p-2.5 text-text-sub hover:text-text transition-colors duration-300"
                        title="インポート"
                    >
                        <Upload size={16} />
                    </button>
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept=".json"
                        onChange={handleFileChange}
                        className="hidden"
                    />
                </div>
            </div>

            {/* Active Trip Info Bar */}
            {activeTrip && (
                <div className="border-t border-edge bg-base-sub/50 px-6 py-2 flex items-center justify-center gap-6 text-xs text-text-sub">
                    <span>{activeTrip.startDate || '未定'} — {activeTrip.endDate || '未定'}</span>
                    <span className="w-px h-3 bg-edge" />
                    <span>{(activeTrip.members || []).length}名</span>
                    <span className="w-px h-3 bg-edge" />
                    <span>¥{(activeTrip.budget || 0).toLocaleString()}</span>
                </div>
            )}
        </header>
    );
}
