import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Wallet,
    Plus,
    Trash2,
    Pencil,
    ArrowLeft,
    TrendingUp,
    TrendingDown,
    Receipt,
    Filter,
    Car,
    ArrowRight,
    Users,
} from 'lucide-react';
import {
    PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
    LineChart, Line, XAxis, YAxis, CartesianGrid,
} from 'recharts';
import { useTripStore } from '../store';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { ExpenseCategory } from '../types';

// ── カテゴリ設定 ──
const CATEGORIES: { key: ExpenseCategory; color: string }[] = [
    { key: '食費', color: '#B86B52' },
    { key: '交通費', color: '#D4915E' },
    { key: '宿泊', color: '#8A827B' },
    { key: '観光', color: '#5C524E' },
    { key: 'お土産', color: '#E6C9A8' },
    { key: 'その他', color: '#3E3A37' },
];

const CATEGORY_COLOR_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.key, c.color]));

// ── フォーム ──
interface ExpenseFormData {
    date: string;
    time: string;
    amount: string;
    category: ExpenseCategory;
    memo: string;
    paidBy: string;
    beneficiaries: string[];
}

const INITIAL_FORM: ExpenseFormData = {
    date: '',
    time: '',
    amount: '',
    category: 'その他',
    memo: '',
    paidBy: '',
    beneficiaries: [],
};

// ── ユーティリティ ──
function formatDateShort(d: string) {
    if (!d) return '';
    const date = new Date(d);
    return `${date.getMonth() + 1}/${date.getDate()}`;
}

// ── 統合された支出エントリ ──
interface UnifiedExpense {
    id: string;
    tripId: string;
    date: string;
    time?: string;
    amount: number;
    category: ExpenseCategory;
    memo: string;
    paidBy: string;
    beneficiaries: string[];
    receiptUrl: string;
    isTransit: boolean;
    transitLogId?: string; // 移動ログの元ID
}

// ── 精算計算: 最小送金リスト ──
interface Settlement {
    from: string;
    to: string;
    amount: number;
}

function calculateSettlements(memberBalances: { name: string; balance: number }[]): Settlement[] {
    // balance > 0: 多く払った（受け取る側）、balance < 0: 少なく払った（支払う側）
    const debtors = memberBalances.filter((m) => m.balance < 0).map((m) => ({ ...m, balance: -m.balance }));
    const creditors = memberBalances.filter((m) => m.balance > 0).map((m) => ({ ...m }));

    debtors.sort((a, b) => b.balance - a.balance);
    creditors.sort((a, b) => b.balance - a.balance);

    const settlements: Settlement[] = [];
    let di = 0, ci = 0;

    while (di < debtors.length && ci < creditors.length) {
        const amount = Math.min(debtors[di].balance, creditors[ci].balance);
        if (amount > 0) {
            settlements.push({
                from: debtors[di].name,
                to: creditors[ci].name,
                amount: Math.round(amount),
            });
        }
        debtors[di].balance -= amount;
        creditors[ci].balance -= amount;
        if (debtors[di].balance < 1) di++;
        if (creditors[ci].balance < 1) ci++;
    }

    return settlements;
}

export function FinancePage() {
    const navigate = useNavigate();
    const {
        trips,
        activeTripId,
        expenses,
        transitLogs,
        addExpense,
        updateExpense,
        deleteExpense,
        updateTransitLog,
        deleteTransitLog,
    } = useTripStore();

    const activeTrip = trips.find((t) => t.id === activeTripId);
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [editingTransitId, setEditingTransitId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
    const [form, setForm] = useState<ExpenseFormData>(INITIAL_FORM);
    const [filterCategory, setFilterCategory] = useState<ExpenseCategory | 'ALL'>('ALL');

    // ── 統合支出リスト（移動ログ → 交通費として自動マージ） ──
    const allExpenses: UnifiedExpense[] = useMemo(() => {
        const manual: UnifiedExpense[] = expenses
            .filter((e) => e.tripId === activeTripId && e.id && e.category && e.date !== undefined)
            .map((e) => ({
                ...e,
                amount: e.amount ?? 0,
                date: e.date ?? '',
                time: e.time ?? '',
                memo: e.memo ?? '',
                paidBy: e.paidBy ?? '',
                beneficiaries: Array.isArray(e.beneficiaries) ? e.beneficiaries : [],
                receiptUrl: e.receiptUrl ?? '',
                isTransit: false,
            }));

        const fromTransit: UnifiedExpense[] = transitLogs
            .filter((t) => t.tripId === activeTripId && t.fare > 0)
            .map((t) => ({
                id: `transit-${t.id}`,
                tripId: t.tripId,
                date: t.date,
                time: '',
                amount: t.fare,
                category: '交通費' as ExpenseCategory,
                memo: `${t.departureIC} → ${t.arrivalIC}`,
                paidBy: t.paidBy,
                beneficiaries: activeTrip?.members || [],
                receiptUrl: '',
                isTransit: true,
                transitLogId: t.id,
            }));

        return [...manual, ...fromTransit].sort((a, b) => {
            const dateCmp = b.date.localeCompare(a.date);
            if (dateCmp !== 0) return dateCmp;
            const timeA = a.time || '00:00';
            const timeB = b.time || '00:00';
            return timeB.localeCompare(timeA);
        });
    }, [expenses, transitLogs, activeTripId, activeTrip]);

    const filteredExpenses = useMemo(
        () => filterCategory === 'ALL' ? allExpenses : allExpenses.filter((e) => e.category === filterCategory),
        [allExpenses, filterCategory]
    );

    // ── 統計 ──
    const stats = useMemo(() => {
        const grandTotal = allExpenses.reduce((s, e) => s + e.amount, 0);
        const budget = activeTrip?.budget || 0;
        const remaining = budget - grandTotal;
        const usagePercent = budget > 0 ? Math.round((grandTotal / budget) * 100) : 0;

        // カテゴリ別集計
        const byCategory = new Map<ExpenseCategory, number>();
        CATEGORIES.forEach((c) => byCategory.set(c.key, 0));
        allExpenses.forEach((e) => {
            byCategory.set(e.category, (byCategory.get(e.category) || 0) + e.amount);
        });

        const categoryData = CATEGORIES
            .map((c) => ({ name: c.key, value: byCategory.get(c.key) || 0, color: c.color }))
            .filter((d) => d.value > 0);

        // 支払い事（時間/件単位）のデータ (折れ線グラフ用)
        let cumulative = 0;
        const timelineData = [...allExpenses].reverse().map((e, index) => {
            cumulative += e.amount;
            return {
                index: index + 1,
                date: formatDateShort(e.date),
                time: e.time || '',
                memo: e.memo,
                category: e.category,
                amount: e.amount,
                cumulative
            };
        });

        // メンバー別集計（精算用）
        const byMember = new Map<string, { paid: number; benefited: number }>();
        (activeTrip?.members || []).forEach((m) => byMember.set(m, { paid: 0, benefited: 0 }));
        allExpenses.forEach((e) => {
            if (e.paidBy && byMember.has(e.paidBy)) {
                byMember.get(e.paidBy)!.paid += e.amount;
            }
            const bens = e.beneficiaries.length > 0 ? e.beneficiaries : (activeTrip?.members || []);
            const share = e.amount / (bens.length || 1);
            bens.forEach((b) => {
                if (byMember.has(b)) {
                    byMember.get(b)!.benefited += share;
                }
            });
        });

        const memberBalances = Array.from(byMember.entries()).map(([name, data]) => ({
            name,
            paid: Math.round(data.paid),
            benefited: Math.round(data.benefited),
            balance: Math.round(data.paid - data.benefited),
        }));

        const settlements = calculateSettlements(memberBalances);

        return { grandTotal, budget, remaining, usagePercent, categoryData, timelineData, totalEntries: allExpenses.length, memberBalances, settlements };
    }, [allExpenses, activeTrip]);

    // ── 未選択状態 ──
    if (!activeTrip) {
        return (
            <div className="animate-fade-in">
                <div className="mb-12">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">Finance</span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">予算管理</h1>
                </div>
                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-20 h-20 rounded-full bg-base-sub flex items-center justify-center mb-8">
                        <Wallet size={32} className="text-text-muted" strokeWidth={1} />
                    </div>
                    <h2 className="font-display text-lg text-text mb-2">旅行プランを選択してください</h2>
                    <p className="text-sm text-text-sub mb-8">ホームから旅行プランを選択すると、予算管理ができます。</p>
                    <button onClick={() => navigate('/')} className="btn-ghost">
                        <ArrowLeft size={15} />ホームへ戻る
                    </button>
                </div>
            </div>
        );
    }

    // ── フォーム操作 ──
    const updateField = <K extends keyof ExpenseFormData>(field: K, value: ExpenseFormData[K]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const openCreateModal = () => {
        setForm(INITIAL_FORM);
        setEditingId(null);
        setEditingTransitId(null);
        setShowFormModal(true);
    };

    const openEditModal = (expense: UnifiedExpense) => {
        if (expense.isTransit && expense.transitLogId) {
            // 移動ログ由来の支出を編集
            const tLog = transitLogs.find((t) => t.id === expense.transitLogId);
            if (!tLog) return;
            setForm({
                date: tLog.date,
                time: '',
                amount: String(tLog.fare),
                category: '交通費',
                memo: `${tLog.departureIC} → ${tLog.arrivalIC}`,
                paidBy: tLog.paidBy,
                beneficiaries: activeTrip.members || [],
            });
            setEditingTransitId(tLog.id);
            setEditingId(null);
        } else {
            // 通常の支出を編集
            const exp = expenses.find((e) => e.id === expense.id);
            if (!exp) return;
            setForm({
                date: exp.date,
                time: exp.time || '',
                amount: String(exp.amount),
                category: exp.category,
                memo: exp.memo,
                paidBy: exp.paidBy,
                beneficiaries: [...exp.beneficiaries],
            });
            setEditingId(exp.id);
            setEditingTransitId(null);
        }
        setShowFormModal(true);
    };

    const handleSave = () => {
        if (!form.amount || !activeTripId) return;

        if (editingTransitId) {
            // 移動ログの運賃・支払者を更新
            updateTransitLog(editingTransitId, {
                fare: Number(form.amount) || 0,
                paidBy: form.paidBy,
            });
        } else if (editingId) {
            updateExpense(editingId, {
                tripId: activeTripId,
                date: form.date,
                time: form.time || undefined,
                amount: Number(form.amount) || 0,
                category: form.category,
                memo: form.memo.trim(),
                paidBy: form.paidBy,
                beneficiaries: form.beneficiaries.length > 0 ? form.beneficiaries : (activeTrip.members || []),
                receiptUrl: '',
            });
        } else {
            addExpense({
                tripId: activeTripId,
                date: form.date,
                time: form.time || undefined,
                amount: Number(form.amount) || 0,
                category: form.category,
                memo: form.memo.trim(),
                paidBy: form.paidBy,
                beneficiaries: form.beneficiaries.length > 0 ? form.beneficiaries : (activeTrip.members || []),
                receiptUrl: '',
            });
        }
        setShowFormModal(false);
        setForm(INITIAL_FORM);
        setEditingId(null);
        setEditingTransitId(null);
    };

    const toggleBeneficiary = (member: string) => {
        setForm((prev) => ({
            ...prev,
            beneficiaries: prev.beneficiaries.includes(member)
                ? prev.beneficiaries.filter((b) => b !== member)
                : [...prev.beneficiaries, member],
        }));
    };

    const isEditingTransit = editingTransitId !== null;
    const modalTitle = editingTransitId ? '交通費を編集' : editingId ? '支出を編集' : '新しい支出';

    return (
        <div className="animate-fade-in">
            {/* ── ヘッダー ── */}
            <div className="flex items-end justify-between mb-8">
                <div>
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">Finance</span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">予算管理</h1>
                    <p className="mt-2 text-sm text-text-sub">{stats.totalEntries} 件の支出記録</p>
                </div>
                <button onClick={openCreateModal} className="btn-accent">
                    <Plus size={16} />
                    <span className="hidden sm:inline">支出を追加</span>
                </button>
            </div>

            {/* ── 予算サマリー ── */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
                <div className="card-elevated p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Wallet size={15} className="text-text-muted" strokeWidth={1.5} />
                        <span className="text-[10px] tracking-editorial text-text-muted uppercase">Budget</span>
                    </div>
                    <p className="font-display text-lg text-text">¥{stats.budget.toLocaleString()}</p>
                    <p className="text-[11px] text-text-muted mt-0.5">設定予算</p>
                </div>

                <div className="card-elevated p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingDown size={15} className="text-accent" strokeWidth={1.5} />
                        <span className="text-[10px] tracking-editorial text-text-muted uppercase">Spent</span>
                    </div>
                    <p className="font-display text-lg text-text">¥{stats.grandTotal.toLocaleString()}</p>
                    <p className="text-[11px] text-text-muted mt-0.5">支出合計（{stats.usagePercent}%）</p>
                </div>

                <div className="card-elevated p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <TrendingUp size={15} className={stats.remaining >= 0 ? 'text-green-600' : 'text-accent'} strokeWidth={1.5} />
                        <span className="text-[10px] tracking-editorial text-text-muted uppercase">Remaining</span>
                    </div>
                    <p className={`font-display text-lg ${stats.remaining >= 0 ? 'text-text' : 'text-accent'}`}>
                        ¥{stats.remaining.toLocaleString()}
                    </p>
                    <p className="text-[11px] text-text-muted mt-0.5">{stats.remaining >= 0 ? '残り予算' : '予算超過'}</p>
                </div>

                <div className="card-elevated p-4">
                    <div className="flex items-center gap-2 mb-2">
                        <Receipt size={15} className="text-text-muted" strokeWidth={1.5} />
                        <span className="text-[10px] tracking-editorial text-text-muted uppercase">Records</span>
                    </div>
                    <p className="font-display text-lg text-text">{stats.totalEntries}</p>
                    <p className="text-[11px] text-text-muted mt-0.5">支出記録数</p>
                </div>
            </div>

            {/* ── チャート部 ── */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
                {/* 円グラフ：カテゴリ別支出 */}
                <div className="card-elevated p-6 lg:col-span-1">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-1">Category Breakdown</span>
                    <h3 className="font-display text-base text-text mb-4">カテゴリ別支出</h3>
                    {stats.categoryData.length > 0 ? (
                        <div className="flex items-center gap-6">
                            <div className="w-32 h-32 shrink-0">
                                <ResponsiveContainer width="100%" height="100%">
                                    <PieChart>
                                        <Pie data={stats.categoryData} cx="50%" cy="50%" innerRadius={25} outerRadius={50} paddingAngle={2} dataKey="value" stroke="none">
                                            {stats.categoryData.map((d, i) => (<Cell key={i} fill={d.color} />))}
                                        </Pie>
                                        <Tooltip formatter={(value: any) => `¥${Number(value).toLocaleString()}`} contentStyle={{ background: '#FAF9F7', border: '1px solid #E8E4E0', borderRadius: '0', fontSize: '12px' }} />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                            <div className="flex-1 space-y-2">
                                {stats.categoryData.map((d) => (
                                    <div key={d.name} className="flex items-center justify-between text-xs">
                                        <div className="flex items-center gap-2">
                                            <div className="w-2.5 h-2.5 rounded-sm" style={{ background: d.color }} />
                                            <span className="text-text-sub">{d.name}</span>
                                        </div>
                                        <span className="text-text font-medium">¥{d.value.toLocaleString()}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <Wallet size={20} className="text-text-muted mb-2" strokeWidth={1.5} />
                            <p className="text-xs text-text-sub">支出データがありません</p>
                        </div>
                    )}
                </div>

                {/* 折れ線グラフ：支出推移 */}
                <div className="card-elevated p-6 lg:col-span-2">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-1">Spending Timeline</span>
                    <h3 className="font-display text-base text-text mb-4">支出推移（支払いごと）</h3>
                    {stats.timelineData.length > 0 ? (
                        <div className="h-64">
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart data={stats.timelineData}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="#E8E4E0" />
                                    <XAxis dataKey="index" tick={{ fontSize: 11, fill: '#8A827B' }} axisLine={false} tickLine={false} tickFormatter={(_v, i) => stats.timelineData[i]?.date || ''} />
                                    <YAxis tick={{ fontSize: 10, fill: '#8A827B' }} axisLine={false} tickLine={false} tickFormatter={(v: number) => v >= 1000 ? `${Math.round(v / 1000)}k` : String(v)} />
                                    <Tooltip
                                        content={({ active, payload }) => {
                                            if (active && payload && payload.length) {
                                                const data = payload[0].payload;
                                                return (
                                                    <div className="bg-[#FAF9F7] border border-[#E8E4E0] p-3 shadow-sm text-xs min-w-[140px]">
                                                        <div className="flex items-center justify-between mb-2 gap-4">
                                                            <span className="font-medium text-text">{data.date} {data.time && <span className="text-text-muted text-[10px] ml-1">{data.time}</span>}</span>
                                                            <span className="text-[10px] bg-dark-panel/5 px-1.5 py-0.5 rounded text-text-sub">{data.category}</span>
                                                        </div>
                                                        {data.memo && <p className="text-text-sub mb-2 line-clamp-2">{data.memo}</p>}
                                                        <p className="font-display text-base text-accent mb-1">¥{data.amount.toLocaleString()}</p>
                                                        <p className="text-[10px] text-text-muted border-t border-edge pt-1">
                                                            累計: <span className="font-medium text-text">¥{data.cumulative.toLocaleString()}</span>
                                                        </p>
                                                    </div>
                                                );
                                            }
                                            return null;
                                        }}
                                        cursor={{ stroke: '#E8E4E0', strokeWidth: 1, strokeDasharray: '3 3' }}
                                    />
                                    <Line
                                        type="linear"
                                        dataKey="cumulative"
                                        stroke="#B86B52"
                                        strokeWidth={2}
                                        dot={{ r: 4, fill: '#FAF9F7', strokeWidth: 2, stroke: '#B86B52' }}
                                        activeDot={{ r: 6, fill: '#B86B52', strokeWidth: 0 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    ) : (
                        <div className="flex flex-col items-center justify-center py-10 text-center">
                            <TrendingUp size={20} className="text-text-muted mb-2" strokeWidth={1.5} />
                            <p className="text-xs text-text-sub">支出データがありません</p>
                        </div>
                    )}
                    {stats.timelineData.length > 0 && (
                        <div className="flex items-center gap-6 mt-3 text-[11px] text-text-muted">
                            <div className="flex items-center gap-1.5">
                                <div className="w-4 h-0.5 bg-[#B86B52] rounded" />
                                <span>累計支出</span>
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* ── メンバー精算 ── */}
            <div className="card-elevated p-6 mb-8">
                <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-1">Settlement</span>
                <h3 className="font-display text-base text-text mb-4">メンバー精算</h3>

                {stats.memberBalances.length > 0 && allExpenses.length > 0 ? (
                    <div className="space-y-6">
                        {/* 各メンバーの立替・受益サマリー */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                            {stats.memberBalances.map((m) => (
                                <div key={m.name} className="bg-base-sub p-3 text-center">
                                    <p className="text-xs text-text-sub mb-1">{m.name}</p>
                                    <p className="text-sm font-display text-text">¥{m.paid.toLocaleString()}</p>
                                    <p className="text-[10px] text-text-muted mt-0.5">支払い</p>
                                    <div className="mt-2 pt-2 border-t border-edge">
                                        <p className={`text-xs font-medium ${m.balance > 0 ? 'text-green-600' : m.balance < 0 ? 'text-accent' : 'text-text-muted'}`}>
                                            {m.balance > 0 ? `+¥${m.balance.toLocaleString()}` : m.balance < 0 ? `-¥${Math.abs(m.balance).toLocaleString()}` : '±¥0'}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* 精算アクションリスト */}
                        {stats.settlements.length > 0 ? (
                            <div>
                                <p className="text-xs text-text-sub mb-3 tracking-wide">精算に必要な送金</p>
                                <div className="space-y-2">
                                    {stats.settlements.map((s, i) => (
                                        <div key={i} className="flex items-center gap-3 p-3 bg-base-sub">
                                            <span className="text-sm text-text font-medium min-w-[3em] text-center">{s.from}</span>
                                            <ArrowRight size={14} className="text-accent shrink-0" />
                                            <span className="text-sm text-text font-medium min-w-[3em] text-center">{s.to}</span>
                                            <span className="ml-auto text-sm font-display text-accent">¥{s.amount.toLocaleString()}</span>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        ) : (
                            <p className="text-xs text-text-muted text-center py-2">精算不要（全員均等）</p>
                        )}
                    </div>
                ) : (
                    <div className="flex flex-col items-center justify-center py-8 text-center">
                        <Users size={20} className="text-text-muted mb-2" strokeWidth={1.5} />
                        <p className="text-xs text-text-sub">支出データを追加すると精算内容が表示されます</p>
                    </div>
                )}
            </div>

            {/* ── 予算進捗バー ── */}
            {stats.budget > 0 && (
                <div className="card-elevated p-6 mb-8">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-1">Budget Progress</span>
                    <h3 className="font-display text-base text-text mb-4">予算消化率</h3>
                    <div className="w-full h-3 bg-base-sub rounded-full overflow-hidden mb-2">
                        <div
                            className="h-full transition-all duration-500 rounded-full"
                            style={{
                                width: `${Math.min(stats.usagePercent, 100)}%`,
                                background: stats.usagePercent > 100 ? '#B86B52' : stats.usagePercent > 80 ? '#D4915E' : '#8A827B',
                            }}
                        />
                    </div>
                    <div className="flex justify-between text-xs text-text-sub">
                        <span>¥{stats.grandTotal.toLocaleString()} / ¥{stats.budget.toLocaleString()}</span>
                        <span>{stats.usagePercent}%</span>
                    </div>
                </div>
            )}

            {/* ── フィルター ── */}
            <div className="flex items-center gap-2 mb-6 overflow-x-auto pb-1">
                <Filter size={14} className="text-text-muted shrink-0" />
                <button
                    onClick={() => setFilterCategory('ALL')}
                    className={`px-3 py-1.5 text-xs tracking-wide transition-all duration-300 shrink-0 ${filterCategory === 'ALL' ? 'bg-dark-panel text-white' : 'bg-base-sub text-text-sub hover:text-text'}`}
                >
                    すべて
                </button>
                {CATEGORIES.map((cat) => (
                    <button
                        key={cat.key}
                        onClick={() => setFilterCategory(cat.key)}
                        className={`px-3 py-1.5 text-xs tracking-wide transition-all duration-300 shrink-0 ${filterCategory === cat.key ? 'bg-dark-panel text-white' : 'bg-base-sub text-text-sub hover:text-text'}`}
                    >
                        {cat.key}
                    </button>
                ))}
            </div>

            {/* ── 支出一覧 ── */}
            {filteredExpenses.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center">
                    <Wallet size={24} className="text-text-muted mb-4" strokeWidth={1.5} />
                    <p className="text-sm text-text-sub mb-2">
                        {filterCategory === 'ALL' ? '支出記録がまだありません' : `「${filterCategory}」の記録がありません`}
                    </p>
                    {filterCategory === 'ALL' && (
                        <button onClick={openCreateModal} className="mt-4 btn-ghost">
                            <Plus size={14} />最初の支出を追加
                        </button>
                    )}
                </div>
            )}

            <div className="space-y-3">
                {filteredExpenses.map((expense) => (
                    <div key={expense.id} className="card-elevated p-4 animate-fade-in">
                        <div className="flex items-center gap-4">
                            <div className="w-1 h-10 rounded-full shrink-0" style={{ background: CATEGORY_COLOR_MAP[expense.category] || '#8A827B' }} />
                            <div className="flex-1 min-w-0">
                                <div className="flex items-center gap-2 mb-0.5">
                                    <span className="text-xs text-text-muted">{expense.date ? formatDateShort(expense.date) : '—'}</span>
                                    <span className="text-[10px] px-1.5 py-0.5 bg-base-sub text-text-sub">{expense.category}</span>
                                    {expense.isTransit && (
                                        <span className="inline-flex items-center gap-0.5 text-[10px] px-1.5 py-0.5 bg-[#D4915E]/10 text-[#D4915E]">
                                            <Car size={9} />移動ログ
                                        </span>
                                    )}
                                </div>
                                <p className="text-sm text-text truncate">{expense.memo || expense.category}</p>
                                {expense.paidBy && <p className="text-[11px] text-text-muted mt-0.5">支払: {expense.paidBy}</p>}
                            </div>
                            <span className="text-base font-display text-text shrink-0">¥{expense.amount.toLocaleString()}</span>
                            <div className="flex items-center gap-1 shrink-0">
                                <button
                                    onClick={() => openEditModal(expense)}
                                    className="p-1.5 text-text-muted hover:text-text transition-colors duration-300"
                                >
                                    <Pencil size={13} />
                                </button>
                                <button
                                    onClick={() => setDeleteTarget(expense.id)}
                                    className="p-1.5 text-text-muted hover:text-accent transition-colors duration-300"
                                >
                                    <Trash2 size={13} />
                                </button>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* ── 作成/編集モーダル ── */}
            <Modal
                isOpen={showFormModal}
                onClose={() => { setShowFormModal(false); setEditingId(null); setEditingTransitId(null); setForm(INITIAL_FORM); }}
                title={modalTitle}
                footer={
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => { setShowFormModal(false); setEditingId(null); setEditingTransitId(null); setForm(INITIAL_FORM); }}
                            className="btn-ghost flex-1 justify-center"
                        >
                            キャンセル
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!form.amount}
                            className="btn-accent flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <Wallet size={14} />
                            {editingId || editingTransitId ? '保存' : '追加'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-4">
                    {/* 移動ログ編集時は区間表示 */}
                    {isEditingTransit && (
                        <div className="p-3 bg-[#D4915E]/10 border border-[#D4915E]/20 text-xs text-text-sub flex items-center gap-2">
                            <Car size={13} className="text-[#D4915E]" />
                            <span>移動ログの交通費: {form.memo}</span>
                        </div>
                    )}

                    <div className="grid grid-cols-2 gap-3">
                        {!isEditingTransit && (
                            <div className="grid grid-cols-2 gap-2 col-span-2 sm:col-span-1">
                                <div>
                                    <label className="block text-xs text-text-sub mb-1.5 tracking-wide">日付</label>
                                    <input type="date" className="input" value={form.date} onChange={(e) => updateField('date', e.target.value)} />
                                </div>
                                <div>
                                    <label className="block text-xs text-text-sub mb-1.5 tracking-wide">時間 (任意)</label>
                                    <input type="time" className="input" value={form.time} onChange={(e) => updateField('time', e.target.value)} />
                                </div>
                            </div>
                        )}
                        <div className={isEditingTransit ? 'col-span-2' : 'col-span-2 sm:col-span-1'}>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                                金額（円）<span className="text-accent">*</span>
                            </label>
                            <input type="number" className="input" placeholder="例: 3500" value={form.amount} onChange={(e) => updateField('amount', e.target.value)} autoFocus />
                        </div>
                    </div>

                    {!isEditingTransit && (
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">カテゴリ</label>
                            <div className="grid grid-cols-3 gap-2">
                                {CATEGORIES.map((cat) => (
                                    <button
                                        key={cat.key}
                                        onClick={() => updateField('category', cat.key)}
                                        className={`py-2 text-xs text-center transition-all duration-300 ${form.category === cat.key ? 'text-white' : 'bg-base-sub text-text-sub hover:text-text'}`}
                                        style={form.category === cat.key ? { background: cat.color } : {}}
                                    >
                                        {cat.key}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">支払った人</label>
                        <select className="input" value={form.paidBy} onChange={(e) => updateField('paidBy', e.target.value)}>
                            <option value="">選択してください</option>
                            {(activeTrip.members || []).map((m) => (<option key={m} value={m}>{m}</option>))}
                        </select>
                    </div>

                    {!isEditingTransit && (
                        <>
                            <div>
                                <label className="block text-xs text-text-sub mb-1.5 tracking-wide">対象者（割り勘メンバー）</label>
                                <div className="flex flex-wrap gap-2">
                                    {(activeTrip.members || []).map((m) => (
                                        <button
                                            key={m}
                                            onClick={() => toggleBeneficiary(m)}
                                            className={`px-3 py-1.5 text-xs transition-all duration-300 ${form.beneficiaries.includes(m) ? 'bg-dark-panel text-white' : 'bg-base-sub text-text-sub hover:text-text'}`}
                                        >
                                            {m}
                                        </button>
                                    ))}
                                </div>
                                <p className="text-[10px] text-text-muted mt-1">未選択の場合は全員で割り勘</p>
                            </div>

                            <div>
                                <label className="block text-xs text-text-sub mb-1.5 tracking-wide">メモ</label>
                                <input type="text" className="input" placeholder="例: 京都駅で昼食" value={form.memo} onChange={(e) => updateField('memo', e.target.value)} />
                            </div>
                        </>
                    )}
                </div>
            </Modal>

            {/* ── 削除確認 ── */}
            <ConfirmDialog
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (deleteTarget) {
                        if (deleteTarget.startsWith('transit-')) {
                            const transitId = deleteTarget.replace('transit-', '');
                            deleteTransitLog(transitId);
                        } else {
                            deleteExpense(deleteTarget);
                        }
                    }
                    setDeleteTarget(null);
                }}
                message="この支出記録を削除しますか？"
            />
        </div>
    );
}
