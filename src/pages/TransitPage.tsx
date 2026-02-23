import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Car,
    Plus,
    Trash2,
    Pencil,
    ArrowLeft,
    Clock,
    Wallet,
    AlertTriangle,
} from 'lucide-react';
import { useTripStore } from '../store';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { TransportMode } from '../types';

// ── 交通手段アイコン（削除済み） ──

// ── フォーム ──
interface TransitFormData {
    date: string;
    departureTime: string;
    departureIC: string;
    arrivalIC: string;
    fare: string;
    durationMinutes: string;
    paidBy: string;
    memo: string;
    transportMode: TransportMode;
}

const INITIAL_FORM: TransitFormData = {
    date: '',
    departureTime: '',
    departureIC: '',
    arrivalIC: '',
    fare: '',
    durationMinutes: '',
    paidBy: '',
    memo: '',
    transportMode: 'train',
};

// ── 日付フォーマット ──
function formatDateShort(d: string) {
    if (!d) return '';
    const date = new Date(d);
    return `${date.getMonth() + 1}/${date.getDate()}`;
}

function formatDuration(minutes: number) {
    if (minutes < 60) return `${minutes}分`;
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    return m > 0 ? `${h}時間${m}分` : `${h}時間`;
}

export function TransitPage() {
    const navigate = useNavigate();
    const {
        trips,
        activeTripId,
        transitLogs,
        addTransitLog,
        updateTransitLog,
        deleteTransitLog,
    } = useTripStore();

    const activeTrip = trips.find((t) => t.id === activeTripId);
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
    const [form, setForm] = useState<TransitFormData>(INITIAL_FORM);

    const tripLogs = useMemo(
        () => transitLogs
            .filter((t) => t.tripId === activeTripId)
            .sort((a, b) => {
                if (a.date !== b.date) return a.date.localeCompare(b.date);
                return 0;
            }),
        [transitLogs, activeTripId]
    );

    // ── 統計 ──
    const stats = useMemo(() => {
        const totalFare = tripLogs.reduce((s, l) => s + l.fare, 0);
        const totalDuration = tripLogs.reduce((s, l) => s + l.durationMinutes, 0);
        const totalEntries = tripLogs.length;

        // 同日の車移動の合計時間チェック（安全運転アラート）
        const carDrivingByDate = new Map<string, number>();
        tripLogs.forEach(() => {
            // transportMode は TransitLog にないので、memoから判断するか、
            // store の型には transportMode がないので fare ベースで判断
            // 実際に memo に「車」が含まれる場合をチェック
        });

        return { totalFare, totalDuration, totalEntries, carDrivingByDate };
    }, [tripLogs]);

    // ── 日ごとにグルーピング ──
    const logsByDate = useMemo(() => {
        const groups = new Map<string, typeof tripLogs>();
        tripLogs.forEach((log) => {
            const key = log.date || '日付なし';
            if (!groups.has(key)) groups.set(key, []);
            groups.get(key)!.push(log);
        });
        return groups;
    }, [tripLogs]);

    // ── 安全運転アラート（1日の運転時間が3時間超） ──
    const drivingAlerts = useMemo(() => {
        const alerts: string[] = [];
        logsByDate.forEach((logs, date) => {
            const totalMin = logs.reduce((s, l) => s + l.durationMinutes, 0);
            if (totalMin > 180) {
                alerts.push(`${formatDateShort(date)}: 移動合計 ${formatDuration(totalMin)}（長時間移動に注意）`);
            }
        });
        return alerts;
    }, [logsByDate]);

    // ── 未選択状態 ──
    if (!activeTrip) {
        return (
            <div className="animate-fade-in">
                <div className="mb-12">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">Transit Log</span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">移動・交通ログ</h1>
                </div>
                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-20 h-20 rounded-full bg-base-sub flex items-center justify-center mb-8">
                        <Car size={32} className="text-text-muted" strokeWidth={1} />
                    </div>
                    <h2 className="font-display text-lg text-text mb-2">旅行プランを選択してください</h2>
                    <p className="text-sm text-text-sub mb-8">ホームから旅行プランを選択すると、移動ログを管理できます。</p>
                    <button onClick={() => navigate('/')} className="btn-ghost">
                        <ArrowLeft size={15} />ホームへ戻る
                    </button>
                </div>
            </div>
        );
    }

    // ── フォーム ──
    const updateField = (field: keyof TransitFormData, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const openCreateModal = () => {
        setForm(INITIAL_FORM);
        setEditingId(null);
        setShowFormModal(true);
    };

    const openEditModal = (logId: string) => {
        const log = transitLogs.find((t) => t.id === logId);
        if (!log) return;
        setForm({
            date: log.date,
            departureTime: log.departureTime || '',
            departureIC: log.departureIC,
            arrivalIC: log.arrivalIC,
            fare: log.fare ? String(log.fare) : '',
            durationMinutes: log.durationMinutes ? String(log.durationMinutes) : '',
            paidBy: log.paidBy,
            memo: log.memo,
            transportMode: 'train',
        });
        setEditingId(logId);
        setShowFormModal(true);
    };

    const handleSave = () => {
        if (!form.departureIC.trim() || !form.arrivalIC.trim() || !activeTripId) return;
        const data = {
            tripId: activeTripId,
            date: form.date,
            departureTime: form.departureTime || undefined,
            departureIC: form.departureIC.trim(),
            arrivalIC: form.arrivalIC.trim(),
            fare: Number(form.fare) || 0,
            durationMinutes: Number(form.durationMinutes) || 0,
            paidBy: form.paidBy.trim(),
            memo: form.memo.trim(),
        };

        if (editingId) {
            updateTransitLog(editingId, data);
        } else {
            addTransitLog(data);
        }
        setShowFormModal(false);
        setForm(INITIAL_FORM);
        setEditingId(null);
    };

    return (
        <div className="animate-fade-in">
            {/* ── ヘッダー ── */}
            <div className="flex items-end justify-between mb-8">
                <div>
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">Transit Log</span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">移動・交通ログ</h1>
                    <p className="mt-2 text-sm text-text-sub">{tripLogs.length} 件の記録</p>
                </div>
                <button onClick={openCreateModal} className="btn-accent">
                    <Plus size={16} />
                    <span className="hidden sm:inline">記録を追加</span>
                </button>
            </div>

            {/* ── 統計カード ── */}
            <div className="grid grid-cols-3 gap-4 mb-8">
                <div className="card-elevated p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Wallet size={15} className="text-text-muted" strokeWidth={1.5} />
                        <span className="text-[10px] tracking-editorial text-text-muted uppercase">Total Fare</span>
                    </div>
                    <p className="font-display text-lg text-text">¥{stats.totalFare.toLocaleString()}</p>
                    <p className="text-[11px] text-text-muted mt-0.5">交通費合計</p>
                </div>
                <div className="card-elevated p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Clock size={15} className="text-text-muted" strokeWidth={1.5} />
                        <span className="text-[10px] tracking-editorial text-text-muted uppercase">Duration</span>
                    </div>
                    <p className="font-display text-lg text-text">{formatDuration(stats.totalDuration)}</p>
                    <p className="text-[11px] text-text-muted mt-0.5">移動時間合計</p>
                </div>
                <div className="card-elevated p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Car size={15} className="text-text-muted" strokeWidth={1.5} />
                        <span className="text-[10px] tracking-editorial text-text-muted uppercase">Entries</span>
                    </div>
                    <p className="font-display text-lg text-text">{stats.totalEntries}</p>
                    <p className="text-[11px] text-text-muted mt-0.5">移動記録数</p>
                </div>
            </div>

            {/* ── 安全運転アラート ── */}
            {drivingAlerts.length > 0 && (
                <div className="mb-8 p-4 bg-warm-alert/10 border border-warm-alert/20">
                    <div className="flex items-center gap-2 mb-2">
                        <AlertTriangle size={16} className="text-warm-alert" strokeWidth={1.5} />
                        <span className="text-xs font-medium text-warm-alert tracking-wide">安全運転アラート</span>
                    </div>
                    {drivingAlerts.map((alert, i) => (
                        <p key={i} className="text-xs text-text-sub ml-6 leading-relaxed">{alert}</p>
                    ))}
                </div>
            )}

            {/* ── 空状態 ── */}
            {tripLogs.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-base-sub flex items-center justify-center mb-6">
                        <Car size={24} className="text-text-muted" strokeWidth={1.5} />
                    </div>
                    <p className="text-sm text-text-sub mb-2">移動記録がまだありません</p>
                    <button onClick={openCreateModal} className="mt-4 btn-ghost">
                        <Plus size={14} />最初の記録を追加
                    </button>
                </div>
            )}

            {/* ── 日ごとタイムライン ── */}
            {Array.from(logsByDate.entries()).map(([date, logs]) => (
                <div key={date} className="mb-8">
                    <div className="flex items-center gap-3 mb-4">
                        <h3 className="font-display text-sm text-text">
                            {date !== '日付なし' ? formatDateShort(date) : date}
                        </h3>
                        <div className="flex-1 h-px bg-edge" />
                        <span className="text-[10px] text-text-muted tracking-editorial">
                            {logs.length} ENTRIES
                        </span>
                    </div>

                    <div className="space-y-3">
                        {logs.map((log) => (
                            <div key={log.id} className="card-elevated p-4 animate-fade-in">
                                <div className="flex items-center gap-4">
                                    {/* 区間 */}
                                    <div className="flex-1 min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="font-medium text-text">{log.departureIC}</span>
                                            <span className="mx-2 text-text-muted">→</span>
                                            <span className="font-medium text-text">{log.arrivalIC}</span>
                                        </div>
                                        {log.departureTime && (
                                            <div className="text-[10px] text-text-muted mt-0.5 flex items-center gap-1">
                                                <Clock size={10} /> {log.departureTime}
                                            </div>
                                        )}
                                    </div>

                                    {/* 運賃 */}
                                    {log.fare > 0 && (
                                        <span className="text-sm text-text shrink-0">
                                            ¥{log.fare.toLocaleString()}
                                        </span>
                                    )}

                                    {/* アクション */}
                                    <div className="flex items-center gap-1 shrink-0">
                                        <button
                                            onClick={() => openEditModal(log.id)}
                                            className="p-1.5 text-text-muted hover:text-text transition-colors duration-300"
                                        >
                                            <Pencil size={13} />
                                        </button>
                                        <button
                                            onClick={() => setDeleteTarget(log.id)}
                                            className="p-1.5 text-text-muted hover:text-accent transition-colors duration-300"
                                        >
                                            <Trash2 size={13} />
                                        </button>
                                    </div>
                                </div>

                                {/* 詳細行 */}
                                <div className="flex items-center gap-4 mt-2 text-xs text-text-sub">
                                    {log.durationMinutes > 0 && (
                                        <span className="inline-flex items-center gap-1">
                                            <Clock size={11} strokeWidth={1.5} />
                                            {formatDuration(log.durationMinutes)}
                                        </span>
                                    )}
                                    {log.paidBy && (
                                        <span className="inline-flex items-center gap-1">
                                            <Wallet size={11} strokeWidth={1.5} />
                                            {log.paidBy}
                                        </span>
                                    )}
                                    {log.memo && (
                                        <span className="text-text-muted truncate">{log.memo}</span>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            ))}

            {/* ── 作成/編集モーダル ── */}
            <Modal
                isOpen={showFormModal}
                onClose={() => { setShowFormModal(false); setEditingId(null); setForm(INITIAL_FORM); }}
                title={editingId ? '移動記録を編集' : '新しい移動記録'}
            >
                <div className="space-y-5">
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">日付</label>
                        <input
                            type="date"
                            className="input"
                            value={form.date}
                            onChange={(e) => updateField('date', e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">日付</label>
                            <input
                                type="date"
                                className="input"
                                value={form.date}
                                onChange={(e) => updateField('date', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">時間 (任意)</label>
                            <input
                                type="time"
                                className="input"
                                value={form.departureTime}
                                onChange={(e) => updateField('departureTime', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                                出発 <span className="text-accent">*</span>
                            </label>
                            <input
                                type="text"
                                className="input"
                                placeholder="例: 京都駅"
                                value={form.departureIC}
                                onChange={(e) => updateField('departureIC', e.target.value)}
                                autoFocus
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                                到着 <span className="text-accent">*</span>
                            </label>
                            <input
                                type="text"
                                className="input"
                                placeholder="例: 奈良駅"
                                value={form.arrivalIC}
                                onChange={(e) => updateField('arrivalIC', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">運賃（円）</label>
                            <input
                                type="number"
                                className="input"
                                placeholder="例: 710"
                                value={form.fare}
                                onChange={(e) => updateField('fare', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">所要時間（分）</label>
                            <input
                                type="number"
                                className="input"
                                placeholder="例: 45"
                                value={form.durationMinutes}
                                onChange={(e) => updateField('durationMinutes', e.target.value)}
                            />
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">支払った人</label>
                        <select
                            className="input"
                            value={form.paidBy}
                            onChange={(e) => updateField('paidBy', e.target.value)}
                        >
                            <option value="">選択してください</option>
                            {(activeTrip.members || []).map((m) => (
                                <option key={m} value={m}>{m}</option>
                            ))}
                        </select>
                    </div>

                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">メモ</label>
                        <textarea
                            className="input min-h-[60px] resize-none"
                            placeholder="列車名、便名など..."
                            value={form.memo}
                            onChange={(e) => updateField('memo', e.target.value)}
                            rows={2}
                        />
                    </div>

                    <div className="flex items-center gap-3 pt-3">
                        <button
                            onClick={() => { setShowFormModal(false); setEditingId(null); setForm(INITIAL_FORM); }}
                            className="btn-ghost flex-1 justify-center"
                        >
                            キャンセル
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!form.departureIC.trim() || !form.arrivalIC.trim()}
                            className="btn-accent flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Car size={14} />
                            {editingId ? '保存' : '追加'}
                        </button>
                    </div>
                </div>
            </Modal>

            {/* ── 削除確認 ── */}
            <ConfirmDialog
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (deleteTarget) deleteTransitLog(deleteTarget);
                    setDeleteTarget(null);
                }}
                message="この移動記録を削除しますか？"
            />
        </div>
    );
}
