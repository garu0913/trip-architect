import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    LayoutDashboard,
    Wallet,
    MapPin,
    CalendarRange,
    Receipt,
    Pencil,
    Users,
    ArrowLeft,
} from 'lucide-react';
import {
    PieChart,
    Pie,
    Cell,
    ResponsiveContainer,
    Tooltip,
} from 'recharts';
import { useTripStore } from '../store';
import { Modal } from '../components/Modal';
import type { ExpenseCategory } from '../types';

// ── カテゴリ配色 ──
const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
    '食費': '#B86B52',
    '交通費': '#D4915E',
    '宿泊': '#5C524E',
    '観光': '#8A827B',
    'お土産': '#A35D47',
    'その他': '#B5AFA8',
};

const ALL_CATEGORIES: ExpenseCategory[] = ['食費', '交通費', '宿泊', '観光', 'お土産', 'その他'];

// ── 日付フォーマット ──
function formatDate(d: string) {
    if (!d) return '未定';
    const date = new Date(d);
    return `${date.getFullYear()}年${date.getMonth() + 1}月${date.getDate()}日`;
}

// ── 旅行日数 ──
function getDayCount(start: string, end: string): number | null {
    if (!start || !end) return null;
    const s = new Date(start);
    const e = new Date(end);
    return Math.ceil((e.getTime() - s.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

// ── 編集フォーム ──
interface EditFormData {
    title: string;
    startDate: string;
    endDate: string;
    budget: string;
    members: string;
    memo: string;
}

export function DashboardPage() {
    const navigate = useNavigate();
    const {
        trips,
        activeTripId,
        places,
        itinerary,
        expenses,
        transitLogs,
        updateTrip,
    } = useTripStore();

    const activeTrip = trips.find((t) => t.id === activeTripId);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editForm, setEditForm] = useState<EditFormData>({
        title: '',
        startDate: '',
        endDate: '',
        budget: '',
        members: '',
        memo: '',
    });

    // ── 集計 ──
    const tripPlaces = useMemo(
        () => places.filter((p) => p.tripId === activeTripId),
        [places, activeTripId]
    );
    const tripItinerary = useMemo(
        () => itinerary.filter((i) => i.tripId === activeTripId),
        [itinerary, activeTripId]
    );
    const tripExpenses = useMemo(() => {
        const manual = expenses.filter((e) => e.tripId === activeTripId);
        const transit = transitLogs
            .filter((t) => t.tripId === activeTripId && t.fare > 0)
            .map((t) => ({
                id: `transit-${t.id}`,
                tripId: t.tripId,
                date: t.date,
                amount: t.fare,
                category: '交通費' as ExpenseCategory,
            }));
        return [...manual, ...transit];
    }, [expenses, transitLogs, activeTripId]);

    const totalSpent = useMemo(
        () => tripExpenses.reduce((sum, e) => sum + e.amount, 0),
        [tripExpenses]
    );

    // ── カテゴリ別支出 ──
    const categoryData = useMemo(() => {
        const map = new Map<ExpenseCategory, number>();
        tripExpenses.forEach((e) => {
            map.set(e.category, (map.get(e.category) || 0) + e.amount);
        });
        return ALL_CATEGORIES
            .filter((cat) => map.has(cat))
            .map((cat) => ({
                name: cat,
                value: map.get(cat)!,
                color: CATEGORY_COLORS[cat],
            }));
    }, [tripExpenses]);

    // ── 編集開始 ──
    const handleEditOpen = () => {
        if (!activeTrip) return;
        setEditForm({
            title: activeTrip.title,
            startDate: activeTrip.startDate,
            endDate: activeTrip.endDate,
            budget: activeTrip.budget ? String(activeTrip.budget) : '',
            members: (activeTrip.members || []).join(', '),
            memo: activeTrip.memo,
        });
        setShowEditModal(true);
    };

    const handleEditSave = () => {
        if (!activeTripId || !editForm.title.trim()) return;
        updateTrip(activeTripId, {
            title: editForm.title.trim(),
            startDate: editForm.startDate,
            endDate: editForm.endDate,
            budget: Number(editForm.budget) || 0,
            members: editForm.members
                .split(/[,、]/)
                .map((m) => m.trim())
                .filter(Boolean),
            memo: editForm.memo.trim(),
        });
        setShowEditModal(false);
    };

    const updateField = (field: keyof EditFormData, value: string) => {
        setEditForm((prev) => ({ ...prev, [field]: value }));
    };

    // ── 未選択状態 ──
    if (!activeTrip) {
        return (
            <div className="animate-fade-in">
                <div className="mb-12">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">
                        Dashboard
                    </span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">
                        ダッシュボード
                    </h1>
                </div>

                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-20 h-20 rounded-full bg-base-sub flex items-center justify-center mb-8">
                        <LayoutDashboard size={32} className="text-text-muted" strokeWidth={1} />
                    </div>
                    <h2 className="font-display text-lg text-text mb-2">
                        旅行プランを選択してください
                    </h2>
                    <p className="text-sm text-text-sub mb-8 max-w-sm">
                        ヘッダーのドロップダウンから旅行プランを選択するか、ホームから新規作成してください。
                    </p>
                    <button
                        onClick={() => navigate('/')}
                        className="btn-ghost"
                    >
                        <ArrowLeft size={15} />
                        ホームへ戻る
                    </button>
                </div>
            </div>
        );
    }

    const dayCount = getDayCount(activeTrip.startDate, activeTrip.endDate);
    const remaining = activeTrip.budget - totalSpent;

    return (
        <div className="animate-fade-in">
            {/* ── ヘッダー ── */}
            <div className="mb-10">
                <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">
                    Dashboard
                </span>
                <div className="flex items-start justify-between gap-4">
                    <div>
                        <h1 className="font-display text-2xl sm:text-3xl text-text">
                            {activeTrip.title}
                        </h1>
                        <div className="flex items-center gap-3 mt-3 text-sm text-text-sub flex-wrap">
                            <span className="inline-flex items-center gap-1.5">
                                <CalendarRange size={14} strokeWidth={1.5} />
                                {formatDate(activeTrip.startDate)} — {formatDate(activeTrip.endDate)}
                            </span>
                            {dayCount && (
                                <span className="badge bg-base-sub text-text-sub">
                                    {dayCount}日間
                                </span>
                            )}
                        </div>
                    </div>
                    <button
                        onClick={handleEditOpen}
                        className="btn-ghost shrink-0"
                    >
                        <Pencil size={14} />
                        編集
                    </button>
                </div>
                {activeTrip.memo && (
                    <p className="mt-4 text-sm text-text-sub leading-relaxed max-w-2xl">
                        {activeTrip.memo}
                    </p>
                )}
            </div>

            {/* ── 統計カード ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
                <StatCard
                    icon={<Wallet size={18} strokeWidth={1.5} />}
                    label="予算"
                    value={`¥${activeTrip.budget.toLocaleString()}`}
                    sub="設定予算"
                    delay={0}
                />
                <StatCard
                    icon={<Receipt size={18} strokeWidth={1.5} />}
                    label="支出合計"
                    value={`¥${totalSpent.toLocaleString()}`}
                    sub={remaining >= 0 ? `残り ¥${remaining.toLocaleString()}` : `超過 ¥${Math.abs(remaining).toLocaleString()}`}
                    accent={remaining < 0}
                    delay={1}
                />
                <StatCard
                    icon={<MapPin size={18} strokeWidth={1.5} />}
                    label="スポット"
                    value={String(tripPlaces.length)}
                    sub="候補スポット"
                    delay={2}
                />
                <StatCard
                    icon={<CalendarRange size={18} strokeWidth={1.5} />}
                    label="行程"
                    value={String(tripItinerary.length)}
                    sub="アイテム"
                    delay={3}
                />
            </div>

            {/* ── メインコンテンツ ── */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {/* 予算チャート */}
                <div className="card-elevated p-6">
                    <h3 className="text-[10px] tracking-editorial text-text-muted uppercase mb-4">
                        Budget Breakdown
                    </h3>
                    <h4 className="font-display text-base text-text mb-6">
                        カテゴリ別支出
                    </h4>

                    {categoryData.length > 0 ? (
                        <div className="flex flex-col items-center">
                            <div className="w-52 h-52 relative">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie
                                            data={categoryData}
                                            cx="50%"
                                            cy="50%"
                                            innerRadius={55}
                                            outerRadius={80}
                                            paddingAngle={3}
                                            dataKey="value"
                                            stroke="none"
                                        >
                                            {categoryData.map((entry, index) => (
                                                <Cell key={index} fill={entry.color} />
                                            ))}
                                        </Pie>
                                        <Tooltip
                                            formatter={(value: number | undefined) => `¥${(value ?? 0).toLocaleString()}`}
                                            contentStyle={{
                                                background: '#FAF9F7',
                                                border: '1px solid #E6E1DC',
                                                borderRadius: '2px',
                                                fontSize: '12px',
                                            }}
                                        />
                                    </PieChart>
                                </ResponsiveContainer>
                                {/* 中央テキスト */}
                                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                                    <span className="text-[10px] text-text-muted uppercase tracking-editorial">
                                        残り
                                    </span>
                                    <span className={`font-display text-lg ${remaining < 0 ? 'text-accent' : 'text-text'}`}>
                                        ¥{remaining.toLocaleString()}
                                    </span>
                                </div>
                            </div>

                            {/* 凡例 */}
                            <div className="flex flex-wrap gap-x-5 gap-y-2 mt-6 justify-center">
                                {categoryData.map((cat) => (
                                    <div key={cat.name} className="flex items-center gap-2 text-xs text-text-sub">
                                        <div
                                            className="w-2.5 h-2.5 rounded-full"
                                            style={{ backgroundColor: cat.color }}
                                        />
                                        <span>{cat.name}</span>
                                        <span className="text-text-muted">¥{cat.value.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center py-12 text-center">
                            <Receipt size={24} className="text-text-muted mb-3" strokeWidth={1} />
                            <p className="text-xs text-text-muted">
                                支出データがありません
                            </p>
                        </div>
                    )}
                </div>

                {/* メンバー一覧 */}
                <div className="card-elevated p-6">
                    <h3 className="text-[10px] tracking-editorial text-text-muted uppercase mb-4">
                        Members
                    </h3>
                    <h4 className="font-display text-base text-text mb-6">
                        メンバー
                    </h4>

                    {(activeTrip.members || []).length > 0 ? (
                        <div className="space-y-3">
                            {(activeTrip.members || []).map((member, i) => (
                                <div key={i} className="flex items-center gap-3 py-2">
                                    {/* アバター */}
                                    <div
                                        className="w-9 h-9 rounded-full flex items-center justify-center text-white text-xs font-medium shrink-0"
                                        style={{
                                            background: `linear-gradient(135deg, ${['#B86B52', '#5C524E', '#D4915E', '#8A827B', '#A35D47'][i % 5]
                                                } 0%, ${['#D4915E', '#8A827B', '#E6C9A8', '#B5AFA8', '#B86B52'][i % 5]
                                                } 100%)`,
                                        }}
                                    >
                                        {member.charAt(0)}
                                    </div>
                                    <span className="text-sm text-text">{member}</span>
                                </div>
                            ))}
                        </div>
                    ) : (
                        <div className="flex flex-col items-center py-12 text-center">
                            <Users size={24} className="text-text-muted mb-3" strokeWidth={1} />
                            <p className="text-xs text-text-muted">
                                メンバーが登録されていません
                            </p>
                        </div>
                    )}
                </div>
            </div>

            {/* ── 編集モーダル ── */}
            <Modal isOpen={showEditModal} onClose={() => setShowEditModal(false)} title="旅行プランを編集">
                <div className="space-y-5">
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                            タイトル <span className="text-accent">*</span>
                        </label>
                        <input
                            type="text"
                            className="input"
                            value={editForm.title}
                            onChange={(e) => updateField('title', e.target.value)}
                        />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                                開始日
                            </label>
                            <input
                                type="date"
                                className="input"
                                value={editForm.startDate}
                                onChange={(e) => updateField('startDate', e.target.value)}
                            />
                        </div>
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                                終了日
                            </label>
                            <input
                                type="date"
                                className="input"
                                value={editForm.endDate}
                                onChange={(e) => updateField('endDate', e.target.value)}
                            />
                        </div>
                    </div>
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                            予算（円）
                        </label>
                        <input
                            type="number"
                            className="input"
                            value={editForm.budget}
                            onChange={(e) => updateField('budget', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                            メンバー
                        </label>
                        <input
                            type="text"
                            className="input"
                            placeholder="カンマ区切り: 太郎, 花子, 次郎"
                            value={editForm.members}
                            onChange={(e) => updateField('members', e.target.value)}
                        />
                    </div>
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                            メモ
                        </label>
                        <textarea
                            className="input min-h-[80px] resize-none"
                            value={editForm.memo}
                            onChange={(e) => updateField('memo', e.target.value)}
                            rows={3}
                        />
                    </div>
                    <div className="flex items-center gap-3 pt-3">
                        <button
                            onClick={() => setShowEditModal(false)}
                            className="btn-ghost flex-1 justify-center"
                        >
                            キャンセル
                        </button>
                        <button
                            onClick={handleEditSave}
                            disabled={!editForm.title.trim()}
                            className="btn-primary flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Pencil size={14} />
                            保存
                        </button>
                    </div>
                </div>
            </Modal>
        </div>
    );
}

// ── 統計カード ──
function StatCard({
    icon,
    label,
    value,
    sub,
    accent = false,
    delay = 0,
}: {
    icon: React.ReactNode;
    label: string;
    value: string;
    sub: string;
    accent?: boolean;
    delay?: number;
}) {
    return (
        <div
            className="card-elevated p-5 animate-fade-in-up"
            style={{ animationDelay: `${delay * 0.08}s`, animationFillMode: 'both' }}
        >
            <div className="flex items-center gap-2 mb-3">
                <span className="text-text-muted">{icon}</span>
                <span className="text-[10px] tracking-editorial text-text-muted uppercase">
                    {label}
                </span>
            </div>
            <p className={`font-display text-xl ${accent ? 'text-accent' : 'text-text'}`}>
                {value}
            </p>
            <p className="text-xs text-text-muted mt-1">{sub}</p>
        </div>
    );
}
