import { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    CalendarRange,
    Plus,
    Trash2,
    Pencil,
    ArrowLeft,
    Clock,
    MapPin,
    ChevronDown,
    ChevronUp,
    Train,
    Car as CarIcon,
    Footprints,
    Bus,
    Plane,
    CircleDot,
    RefreshCw,
    ArrowUp,
    ArrowDown,
    Lock,
    Unlock,
    Wallet,
} from 'lucide-react';
import { useTripStore } from '../store';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { TransportMode, ItineraryItem } from '../types';

// ── 交通手段 ──
const TRANSPORT_ICONS: Record<TransportMode, typeof Train> = {
    walk: Footprints, train: Train, car: CarIcon, bus: Bus, plane: Plane, other: CircleDot,
};
const TRANSPORT_LABELS: Record<TransportMode, string> = {
    walk: '徒歩', train: '電車', car: '車', bus: 'バス', plane: '飛行機', other: 'その他',
};

// ── フォーム型 ──
interface ItemFormData {
    date: string;
    type: 'stay' | 'move';
    title: string;
    durationHours: string;        // 追加
    durationMinutes: string;      // 追加
    fixedStartTime: boolean; // 開始時刻を固定するか
    startTime: string;       // HH:mm（固定時のみ使用）
    transportMode: TransportMode;
    memo: string;
    planB: string;
    placeId: string;         // スポット候補から選択
    isProtected: boolean;    // 自動削除保護
}

const INITIAL_FORM: ItemFormData = {
    date: '', type: 'stay', title: '', durationHours: '1', durationMinutes: '0',
    fixedStartTime: false, startTime: '', transportMode: 'train',
    memo: '', planB: '', placeId: '', isProtected: false,
};

// ── ユーティリティ ──
function formatDateLabel(d: string) {
    if (!d) return '';
    const date = new Date(d);
    const days = ['日', '月', '火', '水', '木', '金', '土'];
    return `${date.getMonth() + 1}/${date.getDate()}（${days[date.getDay()]}）`;
}

function getDayNumber(startDate: string, currentDate: string) {
    const start = new Date(startDate);
    const current = new Date(currentDate);
    return Math.floor((current.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
}

function getDateRange(start: string, end: string): string[] {
    const dates: string[] = [];
    const s = new Date(start);
    const e = new Date(end);
    for (let d = new Date(s); d <= e; d.setDate(d.getDate() + 1)) {
        dates.push(d.toISOString().split('T')[0]);
    }
    return dates;
}

function addMinutes(timeStr: string, minutes: number): string {
    if (!timeStr) return '';
    const [h, m] = timeStr.split(':').map(Number);
    const totalMin = h * 60 + m + minutes;
    const nh = Math.floor(totalMin / 60) % 24;
    const nm = totalMin % 60;
    return `${String(nh).padStart(2, '0')}:${String(nm).padStart(2, '0')}`;
}

function formatDuration(minutes: number): string {
    if (minutes <= 0) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h > 0 && m > 0) return `${h}時間${m}分`;
    if (h > 0) return `${h}時間`;
    return `${m}分`;
}

// ── 自動時刻計算 ──
interface ComputedItem extends ItineraryItem {
    computedStart: string;
    computedEnd: string;
}

function computeTimes(items: ItineraryItem[], defaultStart = '09:00'): ComputedItem[] {
    const result: ComputedItem[] = [];
    let currentTime = defaultStart;

    for (const item of items) {
        let start: string;
        if (item.fixedStartTime && item.startTime) {
            start = item.startTime;
            currentTime = item.startTime; // 固定時刻に同期
        } else {
            start = currentTime;
        }

        const dur = item.duration || 60;
        const end = addMinutes(start, dur);

        result.push({ ...item, computedStart: start, computedEnd: end });
        currentTime = end;
    }
    return result;
}

export function ItineraryPage() {
    const navigate = useNavigate();
    const {
        trips, activeTripId, itinerary, places,
        addItineraryItem, updateItineraryItem, deleteItineraryItem,
    } = useTripStore();

    const activeTrip = trips.find((t) => t.id === activeTripId);
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
    const [form, setForm] = useState<ItemFormData>(INITIAL_FORM);
    const [collapsedDays, setCollapsedDays] = useState<Set<string>>(new Set());
    const [showTransit, setShowTransit] = useState(true);

    // ── 自動同期用ロック ──
    const syncLock = useRef(false);

    // ── 旅行スポット ──
    const tripPlaces = useMemo(
        () => places.filter((p) => p.tripId === activeTripId),
        [places, activeTripId]
    );

    // ── 日程 ──
    const dateRange = useMemo(() => {
        if (!activeTrip?.startDate || !activeTrip?.endDate) return [];
        return getDateRange(activeTrip.startDate, activeTrip.endDate);
    }, [activeTrip]);

    // ── 日別グループ（時刻自動計算付き） ──
    const itemsByDate = useMemo(() => {
        const items = itinerary
            .filter((i) => i.tripId === activeTripId)
            .sort((a, b) => {
                const dc = a.date.localeCompare(b.date);
                if (dc !== 0) return dc;
                return a.order - b.order;
            });

        const grouped = new Map<string, ComputedItem[]>();
        dateRange.forEach((d) => grouped.set(d, []));
        const byDate = new Map<string, ItineraryItem[]>();
        dateRange.forEach((d) => byDate.set(d, []));
        items.forEach((item) => {
            const arr = byDate.get(item.date);
            if (arr) arr.push(item);
        });

        byDate.forEach((dayItems, date) => {
            grouped.set(date, computeTimes(dayItems));
        });

        return grouped;
    }, [itinerary, activeTripId, dateRange]);

    const totalItems = useMemo(
        () => itinerary.filter((i) => i.tripId === activeTripId).length,
        [itinerary, activeTripId]
    );

    // ── 自動移動生成・削除 ──
    useEffect(() => {
        if (!activeTripId || tripPlaces.length === 0 || syncLock.current) return;

        let hasChanges = false;

        const timer = setTimeout(() => {
            syncLock.current = true;

            const toAdd: Omit<ItineraryItem, 'id'>[] = [];
            const toUpdate: { id: string; data: Partial<ItineraryItem> }[] = [];
            const toDelete: string[] = [];

            dateRange.forEach((date) => {
                const dayItems = itinerary
                    .filter((i) => i.tripId === activeTripId && i.date === date)
                    .sort((a, b) => a.order - b.order);

                let finalSequence: (ItineraryItem | Omit<ItineraryItem, 'id'>)[] = [];
                let lastStayIdx = -1;

                for (let i = 0; i < dayItems.length; i++) {
                    const current = dayItems[i];
                    if (current.type === 'stay') {
                        const prevItem = finalSequence[finalSequence.length - 1];
                        if (lastStayIdx !== -1 && (!prevItem || prevItem.type !== 'move')) {
                            // 自動で間に移動を作成
                            const prevStay = dayItems[lastStayIdx];
                            const autoMove: Omit<ItineraryItem, 'id'> = {
                                tripId: activeTripId,
                                date: prevStay.date,
                                type: 'move',
                                title: `${prevStay.title} → ${current.title}`,
                                duration: 30, // 30分をデフォルト
                                fixedStartTime: false,
                                startTime: '',
                                endTime: '',
                                transportMode: 'train',
                                memo: '',
                                order: 0,
                                isProtected: false,
                            };
                            toAdd.push(autoMove);
                            finalSequence.push(autoMove);
                            hasChanges = true;
                        }
                        finalSequence.push(current);
                        lastStayIdx = i;
                    } else {
                        // 移動アイテムの処理
                        if (current.isProtected) {
                            finalSequence.push(current);
                        } else {
                            // 保護されていない移動（自動生成されたもの等）
                            let hasNextStay = false;
                            let nextStayTitle = '';
                            for (let j = i + 1; j < dayItems.length; j++) {
                                if (dayItems[j].type === 'stay') {
                                    hasNextStay = true;
                                    nextStayTitle = dayItems[j].title;
                                    break;
                                }
                            }

                            if (lastStayIdx === -1 || !hasNextStay) {
                                // 滞在と滞在の間でなくなったので削除
                                toDelete.push(current.id);
                                hasChanges = true;
                            } else {
                                // 滞在と滞在の間にあるのでタイトルを正しいものに更新
                                const expectedTitle = `${dayItems[lastStayIdx].title} → ${nextStayTitle}`;
                                if (current.title !== expectedTitle) {
                                    toUpdate.push({ id: current.id, data: { title: expectedTitle } });
                                    finalSequence.push({ ...current, title: expectedTitle });
                                    hasChanges = true;
                                } else {
                                    finalSequence.push(current);
                                }
                            }
                        }
                    }
                }

                // 順番のずれをチェックして更新
                finalSequence.forEach((item, index) => {
                    const existingItem = item as ItineraryItem;
                    if (existingItem.id) {
                        if (existingItem.order !== index) {
                            const update = toUpdate.find(u => u.id === existingItem.id);
                            if (update) {
                                update.data.order = index;
                            } else {
                                toUpdate.push({ id: existingItem.id, data: { order: index } });
                                hasChanges = true;
                            }
                        }
                    } else {
                        item.order = index;
                    }
                });
            });

            if (hasChanges) {
                toAdd.forEach((item) => addItineraryItem(item));
                toUpdate.forEach((update) => updateItineraryItem(update.id, update.data));
                toDelete.forEach((id) => deleteItineraryItem(id));
            }

            setTimeout(() => { syncLock.current = false; }, 50);

        }, 100);

        return () => clearTimeout(timer);
    }, [itinerary, activeTripId, dateRange, tripPlaces, addItineraryItem, updateItineraryItem, deleteItineraryItem]);

    // ── 未選択状態 ──
    if (!activeTrip) {
        return (
            <div className="animate-fade-in">
                <div className="mb-12">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">Itinerary</span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">行程表</h1>
                </div>
                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-20 h-20 rounded-full bg-base-sub flex items-center justify-center mb-8">
                        <CalendarRange size={32} className="text-text-muted" strokeWidth={1} />
                    </div>
                    <h2 className="font-display text-lg text-text mb-2">旅行プランを選択してください</h2>
                    <p className="text-sm text-text-sub mb-8">ホームから旅行プランを選択すると、行程表を編集できます。</p>
                    <button onClick={() => navigate('/')} className="btn-ghost">
                        <ArrowLeft size={15} />ホームへ戻る
                    </button>
                </div>
            </div>
        );
    }

    // ── フォーム操作 ──
    const updateField = <K extends keyof ItemFormData>(field: K, value: ItemFormData[K]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const openCreateModal = (presetDate?: string) => {
        setForm({
            ...INITIAL_FORM,
            date: presetDate || dateRange[0] || '',
        });
        setEditingId(null);
        setShowFormModal(true);
    };

    const openEditModal = (item: ItineraryItem) => {
        setForm({
            date: item.date,
            type: item.type,
            title: item.title,
            durationHours: item.duration ? String(Math.floor(item.duration / 60)) : '',
            durationMinutes: item.duration ? String(item.duration % 60) : '',
            fixedStartTime: item.fixedStartTime || false,
            startTime: item.startTime || '',
            transportMode: item.transportMode || 'train',
            memo: item.memo,
            planB: item.planB || '',
            placeId: item.placeId || '',
            isProtected: item.isProtected || false,
        });
        setEditingId(item.id);
        setShowFormModal(true);
    };

    const handleSelectPlace = (placeId: string) => {
        const place = tripPlaces.find((p) => p.id === placeId);
        if (place) {
            setForm((prev) => ({
                ...prev,
                placeId: place.id,
                title: place.name,
                durationHours: place.estimatedDuration ? String(Math.floor(place.estimatedDuration / 60)) : prev.durationHours,
                durationMinutes: place.estimatedDuration ? String(place.estimatedDuration % 60) : prev.durationMinutes,
            }));
        } else {
            setForm((prev) => ({ ...prev, placeId: '', title: '' }));
        }
    };

    const handleSave = () => {
        if (!form.title.trim() || !activeTripId) return;

        // orderを計算
        const existingItems = itinerary
            .filter((i) => i.tripId === activeTripId && i.date === form.date)
            .sort((a, b) => a.order - b.order);

        const dur = ((Number(form.durationHours) || 0) * 60) + (Number(form.durationMinutes) || 0) || 60;

        const data: Omit<ItineraryItem, 'id'> = {
            tripId: activeTripId,
            date: form.date,
            type: form.type,
            title: form.title.trim(),
            startTime: form.fixedStartTime ? form.startTime : '',
            endTime: '', // 自動計算されるため空
            duration: dur,
            fixedStartTime: form.fixedStartTime || undefined,
            placeId: form.type === 'stay' && form.placeId ? form.placeId : undefined,
            transportMode: form.type === 'move' ? form.transportMode : undefined,
            memo: form.memo.trim(),
            planB: form.planB.trim() || undefined,
            isProtected: form.type === 'move' ? form.isProtected : undefined,
            order: editingId
                ? (itinerary.find((i) => i.id === editingId)?.order ?? existingItems.length)
                : existingItems.length,
        };

        if (editingId) {
            updateItineraryItem(editingId, data);
        } else {
            addItineraryItem(data);
        }
        setShowFormModal(false);
        setForm(INITIAL_FORM);
        setEditingId(null);
    };

    // ── 並べ替え ──
    const moveItem = useCallback((date: string, currentOrder: number, direction: 'up' | 'down') => {
        const dayItems = itinerary
            .filter((i) => i.tripId === activeTripId && i.date === date)
            .sort((a, b) => a.order - b.order);

        const idx = dayItems.findIndex((i) => i.order === currentOrder);
        if (idx < 0) return;

        const swapIdx = direction === 'up' ? idx - 1 : idx + 1;
        if (swapIdx < 0 || swapIdx >= dayItems.length) return;

        // swap orders
        const updated = dayItems.map((item, i) => {
            if (i === idx) return { ...item, order: dayItems[swapIdx].order };
            if (i === swapIdx) return { ...item, order: dayItems[idx].order };
            return item;
        });

        // 更新
        updated.forEach((item) => {
            const original = dayItems.find((d) => d.id === item.id);
            if (original && original.order !== item.order) {
                updateItineraryItem(item.id, { order: item.order });
            }
        });
    }, [itinerary, activeTripId, updateItineraryItem]);

    const toggleDay = (date: string) => {
        setCollapsedDays((prev) => {
            const next = new Set(prev);
            if (next.has(date)) next.delete(date);
            else next.add(date);
            return next;
        });
    };

    return (
        <div className="animate-fade-in">
            {/* ── ヘッダー ── */}
            <div className="flex items-end justify-between mb-8">
                <div>
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">Itinerary</span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">行程表</h1>
                    <p className="mt-2 text-sm text-text-sub">
                        {dateRange.length > 0 ? `${dateRange.length}日間 · ${totalItems}件の予定` : '日程を設定してください'}
                    </p>
                </div>
                <div className="flex items-center gap-3">
                    <button
                        onClick={() => setShowTransit(!showTransit)}
                        className={`text-xs px-3 py-1.5 rounded transition-colors ${showTransit ? 'bg-base-sub text-text border border-edge' : 'bg-transparent text-text-sub border border-transparent hover:bg-base-sub/50'}`}
                    >
                        移動を{showTransit ? '隠す' : '表示'}
                    </button>
                    <button onClick={() => openCreateModal()} className="btn-accent">
                        <Plus size={16} />
                        <span className="hidden sm:inline">予定を追加</span>
                    </button>
                </div>
            </div>

            {/* ── 旅行日程未設定 ── */}
            {dateRange.length === 0 && (
                <div className="flex flex-col items-center justify-center py-16 text-center card-elevated p-8">
                    <CalendarRange size={28} className="text-text-muted mb-4" strokeWidth={1.5} />
                    <h3 className="font-display text-base text-text mb-2">旅行日程が未設定です</h3>
                    <p className="text-sm text-text-sub mb-6">ダッシュボードから開始日と終了日を設定してください。</p>
                    <button onClick={() => navigate('/dashboard')} className="btn-ghost">
                        <ArrowLeft size={14} />ダッシュボードへ
                    </button>
                </div>
            )}

            {/* ── タイムライン ── */}
            <div className="space-y-6">
                {dateRange.map((date) => {
                    const dayItems = itemsByDate.get(date) || [];
                    const dayNum = getDayNumber(activeTrip.startDate, date);
                    const isCollapsed = collapsedDays.has(date);

                    return (
                        <div key={date} className="card-elevated overflow-hidden animate-fade-in">
                            {/* 日付ヘッダー */}
                            <button
                                onClick={() => toggleDay(date)}
                                className="w-full flex items-center justify-between px-6 py-4 hover:bg-base-sub/50 transition-colors duration-300"
                            >
                                <div className="flex items-center gap-4">
                                    <div className="w-10 h-10 bg-dark-panel text-white flex items-center justify-center text-sm font-display shrink-0">
                                        {dayNum}
                                    </div>
                                    <div className="text-left">
                                        <p className="text-[10px] tracking-editorial text-text-muted uppercase">Day {dayNum}</p>
                                        <p className="text-sm text-text font-medium">{formatDateLabel(date)}</p>
                                    </div>
                                </div>
                                <div className="flex items-center gap-3">
                                    <span className="text-xs text-text-muted">{dayItems.length} 件</span>
                                    {isCollapsed ? <ChevronDown size={16} className="text-text-muted" /> : <ChevronUp size={16} className="text-text-muted" />}
                                </div>
                            </button>

                            {/* 日付コンテンツ */}
                            {!isCollapsed && (
                                <div className="border-t border-edge">
                                    {dayItems.length === 0 ? (
                                        <div className="flex flex-col items-center py-8 text-center">
                                            <p className="text-xs text-text-muted mb-3">この日の予定はありません</p>
                                            <button onClick={() => openCreateModal(date)} className="btn-ghost text-xs">
                                                <Plus size={12} />予定を追加
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="relative">
                                            {/* タイムライン線 */}
                                            <div className="absolute left-[2.15rem] top-0 bottom-0 w-px bg-edge" />

                                            {dayItems.map((item, idx) => {
                                                if (!showTransit && item.type === 'move') return null;

                                                const TransportIcon = item.transportMode ? TRANSPORT_ICONS[item.transportMode] : CircleDot;
                                                const isMove = item.type === 'move';
                                                const linkedPlace = item.placeId ? tripPlaces.find((p) => p.id === item.placeId) : null;

                                                return (
                                                    <div key={item.id} className={`relative flex gap-4 px-6 group hover:bg-base-sub/30 transition-colors duration-300 ${isMove ? 'py-1.5' : 'py-4'}`}>
                                                        {/* タイムラインドット */}
                                                        <div className="relative z-10 shrink-0 mt-0.5">
                                                            <div className={`rounded-full flex items-center justify-center text-white ${isMove ? 'w-4 h-4 bg-[#D4915E] mt-0.5' : 'w-5 h-5 bg-dark-panel'}`}>
                                                                {isMove ? (
                                                                    <TransportIcon size={9} strokeWidth={2} />
                                                                ) : (
                                                                    <MapPin size={11} strokeWidth={2} />
                                                                )}
                                                            </div>
                                                        </div>

                                                        {/* 内容 */}
                                                        {isMove ? (
                                                            <div className="flex-1 min-w-0 flex items-center gap-3 py-1 bg-transparent max-w-[60%] opacity-80">
                                                                {/* 時間表示 */}
                                                                <span className="text-[11px] text-text-muted font-medium w-12 shrink-0 pt-0.5">
                                                                    {item.computedStart}
                                                                </span>
                                                                <div className="flex items-center gap-2 min-w-0 flex-1">
                                                                    <span className="text-[10px] font-medium px-1.5 py-0.5 rounded-sm bg-[#D4915E]/10 text-[#D4915E] shrink-0">
                                                                        {item.transportMode ? TRANSPORT_LABELS[item.transportMode] : '移動'}
                                                                    </span>
                                                                    <p className="text-sm text-text-sub font-medium truncate">
                                                                        {item.title}
                                                                    </p>
                                                                    {item.duration && (
                                                                        <span className="text-[10px] text-text-muted shrink-0 ml-1">
                                                                            ({formatDuration(item.duration)})
                                                                        </span>
                                                                    )}
                                                                </div>
                                                            </div>
                                                        ) : (
                                                            <div className="flex-1 min-w-0 p-3 rounded-md bg-white shadow-sm border border-transparent hover:border-edge/50 transition-colors">
                                                                <div className="flex items-center gap-2 mb-1.5 flex-wrap">
                                                                    {/* 時間表示 */}
                                                                    <span className="inline-flex items-center gap-1 text-xs text-text-muted font-medium">
                                                                        <Clock size={10} />
                                                                        {item.computedStart} – {item.computedEnd}
                                                                    </span>
                                                                    {item.fixedStartTime && (
                                                                        <span className="inline-flex items-center gap-0.5 text-[9px] px-1 py-0.5 bg-accent/10 text-accent rounded-sm">
                                                                            <Lock size={8} />固定
                                                                        </span>
                                                                    )}
                                                                    <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-sm bg-dark-panel text-white">
                                                                        滞在
                                                                    </span>
                                                                    {item.duration && (
                                                                        <span className="text-[10px] text-text-muted">
                                                                            ({formatDuration(item.duration)})
                                                                        </span>
                                                                    )}
                                                                </div>
                                                                <p className="font-medium text-base text-text">
                                                                    {item.title}
                                                                </p>
                                                                {linkedPlace && (
                                                                    <div className="mt-1 flex flex-col gap-1">
                                                                        <p className="text-[11px] text-accent flex items-center gap-1">
                                                                            <MapPin size={9} />{linkedPlace.name}
                                                                            {linkedPlace.address && <span className="text-text-muted ml-1">({linkedPlace.address})</span>}
                                                                        </p>
                                                                        {linkedPlace.budgetEstimate > 0 && (
                                                                            <div className="flex items-center gap-1 text-[10px] text-text-muted ml-0.5">
                                                                                <Wallet size={9} strokeWidth={1.5} />
                                                                                <span>
                                                                                    ¥{linkedPlace.budgetType === 'perPerson'
                                                                                        ? (linkedPlace.budgetEstimate * (activeTrip.members?.length || 1)).toLocaleString()
                                                                                        : linkedPlace.budgetEstimate.toLocaleString()}
                                                                                </span>
                                                                                <span className="opacity-70 ml-0.5">
                                                                                    (
                                                                                    {linkedPlace.budgetType === 'perPerson'
                                                                                        ? `${activeTrip.members?.length || 1}名分 合計`
                                                                                        : '合計'}
                                                                                    )
                                                                                </span>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                                {item.memo && <p className="text-xs text-text-sub mt-1 line-clamp-2">{item.memo}</p>}
                                                                {item.planB && (
                                                                    <div className="flex items-center gap-1.5 mt-2 text-[11px] text-text-muted">
                                                                        <RefreshCw size={10} />
                                                                        <span>Plan B: {item.planB}</span>
                                                                    </div>
                                                                )}
                                                            </div>
                                                        )}

                                                        {/* アクション */}
                                                        <div className="flex flex-col items-center gap-0.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 ml-auto">
                                                            <button
                                                                onClick={() => moveItem(date, item.order, 'up')}
                                                                disabled={idx === 0}
                                                                className="p-1 text-text-muted hover:text-text transition-colors duration-300 disabled:opacity-20"
                                                                title="上に移動"
                                                            >
                                                                <ArrowUp size={12} />
                                                            </button>
                                                            <button onClick={() => openEditModal(item)} className="p-1 text-text-muted hover:text-text transition-colors duration-300" title="編集">
                                                                <Pencil size={12} />
                                                            </button>
                                                            <button onClick={() => setDeleteTarget(item.id)} className="p-1 text-text-muted hover:text-accent transition-colors duration-300" title="削除">
                                                                <Trash2 size={12} />
                                                            </button>
                                                            <button
                                                                onClick={() => moveItem(date, item.order, 'down')}
                                                                disabled={idx === dayItems.length - 1}
                                                                className="p-1 text-text-muted hover:text-text transition-colors duration-300 disabled:opacity-20"
                                                                title="下に移動"
                                                            >
                                                                <ArrowDown size={12} />
                                                            </button>
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                            {/* この日に追加ボタン */}
                                            <div className="px-6 py-3 border-t border-edge/50">
                                                <button onClick={() => openCreateModal(date)} className="flex items-center gap-1.5 text-xs text-text-muted hover:text-accent transition-colors duration-300">
                                                    <Plus size={12} />この日に予定を追加
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>
                    );
                })}
            </div>

            {/* ── 作成/編集モーダル ── */}
            <Modal
                isOpen={showFormModal}
                onClose={() => { setShowFormModal(false); setEditingId(null); setForm(INITIAL_FORM); }}
                title={editingId ? '予定を編集' : '新しい予定'}
                maxWidth="max-w-md"
                footer={
                    <div className="flex items-center gap-3">
                        <button
                            onClick={() => { setShowFormModal(false); setEditingId(null); setForm(INITIAL_FORM); }}
                            className="btn-ghost flex-1 justify-center"
                        >
                            キャンセル
                        </button>
                        <button
                            onClick={handleSave}
                            disabled={!form.title.trim()}
                            className="btn-accent flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <CalendarRange size={14} />
                            {editingId ? '保存' : '追加'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-4">
                    {/* 日付 & 種類 */}
                    <div className="grid grid-cols-2 gap-3">
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">日付 <span className="text-accent">*</span></label>
                            <select className="input" value={form.date} onChange={(e) => updateField('date', e.target.value)}>
                                <option value="">選択</option>
                                {dateRange.map((d) => (
                                    <option key={d} value={d}>Day {getDayNumber(activeTrip.startDate, d)} - {formatDateLabel(d)}</option>
                                ))}
                            </select>
                        </div>
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">種類</label>
                            <div className="grid grid-cols-2 gap-2">
                                <button
                                    onClick={() => { updateField('type', 'stay'); updateField('placeId', ''); }}
                                    className={`py-2 text-xs text-center transition-all duration-300 ${form.type === 'stay' ? 'bg-dark-panel text-white' : 'bg-base-sub text-text-sub hover:text-text'}`}
                                >
                                    滞在
                                </button>
                                <button
                                    onClick={() => { updateField('type', 'move'); updateField('placeId', ''); }}
                                    className={`py-2 text-xs text-center transition-all duration-300 ${form.type === 'move' ? 'bg-[#D4915E] text-white' : 'bg-base-sub text-text-sub hover:text-text'}`}
                                >
                                    移動
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* スポット候補から選択（滞在のみ） */}
                    {form.type === 'stay' && tripPlaces.length > 0 && (
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                                <MapPin size={10} className="inline mr-1" />スポット候補から選択
                            </label>
                            <select
                                className="input"
                                value={form.placeId}
                                onChange={(e) => handleSelectPlace(e.target.value)}
                            >
                                <option value="">手動で入力</option>
                                {tripPlaces.map((p) => (
                                    <option key={p.id} value={p.id}>
                                        {p.name}
                                        {p.estimatedDuration ? ` (${formatDuration(p.estimatedDuration)})` : ''}
                                        {p.priority === 'MUST' ? ' ★' : p.priority === 'WISH' ? ' ♡' : ''}
                                    </option>
                                ))}
                            </select>
                        </div>
                    )}

                    {/* タイトル */}
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                            タイトル <span className="text-accent">*</span>
                        </label>
                        <input
                            type="text"
                            className="input"
                            placeholder={form.type === 'move' ? '例: 京都駅 → 嵐山' : '例: 伏見稲荷大社'}
                            value={form.title}
                            onChange={(e) => updateField('title', e.target.value)}
                            autoFocus={!form.placeId}
                        />
                    </div>

                    {/* 所要時間 */}
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">所要時間</label>
                        <div className="flex items-center gap-4">
                            <div className="flex items-center gap-2 flex-1 relative">
                                <input
                                    type="number"
                                    className="input w-full text-center px-1"
                                    placeholder="1"
                                    min="0"
                                    value={form.durationHours}
                                    onChange={(e) => updateField('durationHours', e.target.value)}
                                />
                                <span className="text-xs text-text-sub shrink-0 absolute -right-6">時間</span>
                            </div>
                            <div className="flex items-center gap-2 flex-1 relative mr-6">
                                <input
                                    type="number"
                                    className="input w-full text-center px-1"
                                    placeholder="0"
                                    min="0"
                                    max="59"
                                    value={form.durationMinutes}
                                    onChange={(e) => updateField('durationMinutes', e.target.value)}
                                />
                                <span className="text-xs text-text-sub shrink-0 absolute -right-4">分</span>
                            </div>
                            <div className="flex gap-1 ml-2">
                                {[30, 60, 90, 120].map((min) => {
                                    const h = String(Math.floor(min / 60));
                                    const m = String(min % 60);
                                    const isActive = form.durationHours === h && form.durationMinutes === m;
                                    return (
                                        <button
                                            key={min}
                                            onClick={() => {
                                                updateField('durationHours', h);
                                                updateField('durationMinutes', m);
                                            }}
                                            className={`px-2 py-1.5 text-[10px] transition-all duration-300 ${isActive ? 'bg-dark-panel text-white' : 'bg-base-sub text-text-sub hover:text-text'}`}
                                        >
                                            {formatDuration(min)}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* 開始時刻固定 */}
                    <div>
                        <div className="flex items-center justify-between mb-1.5">
                            <label className="text-xs text-text-sub tracking-wide flex items-center gap-1">
                                {form.fixedStartTime ? <Lock size={10} /> : <Unlock size={10} />}
                                開始時刻を固定
                            </label>
                            <button
                                onClick={() => updateField('fixedStartTime', !form.fixedStartTime)}
                                className={`w-10 h-5 rounded-full transition-all duration-300 relative ${form.fixedStartTime ? 'bg-accent' : 'bg-base-sub'}`}
                            >
                                <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${form.fixedStartTime ? 'left-[1.375rem]' : 'left-0.5'}`} />
                            </button>
                        </div>
                        {form.fixedStartTime && (
                            <input
                                type="time"
                                className="input"
                                value={form.startTime}
                                onChange={(e) => updateField('startTime', e.target.value)}
                            />
                        )}
                        <p className="text-[10px] text-text-muted mt-1">
                            {form.fixedStartTime ? '予約などで開始時刻が決まっている場合はONにしてください' : '前の予定の終了時刻から自動計算されます'}
                        </p>
                    </div>

                    {/* 交通手段（移動のみ） */}
                    {form.type === 'move' && (
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">交通手段</label>
                            <div className="grid grid-cols-3 gap-2">
                                {(Object.keys(TRANSPORT_LABELS) as TransportMode[]).map((mode) => {
                                    const Icon = TRANSPORT_ICONS[mode];
                                    return (
                                        <button
                                            key={mode}
                                            onClick={() => updateField('transportMode', mode)}
                                            className={`flex items-center justify-center gap-1.5 py-2 text-xs transition-all duration-300 ${form.transportMode === mode ? 'bg-[#D4915E] text-white' : 'bg-base-sub text-text-sub hover:text-text'
                                                }`}
                                        >
                                            <Icon size={12} />{TRANSPORT_LABELS[mode]}
                                        </button>
                                    );
                                })}
                            </div>

                            <div className="flex items-center justify-between mb-1.5 mt-6 border-t border-edge/50 pt-4">
                                <label className="text-xs text-text-sub tracking-wide flex items-center gap-1">
                                    {form.isProtected ? <Lock size={10} /> : <Unlock size={10} />}
                                    自動削除しない（保護）
                                </label>
                                <button
                                    onClick={() => updateField('isProtected', !form.isProtected)}
                                    className={`w-10 h-5 rounded-full transition-all duration-300 relative ${form.isProtected ? 'bg-accent' : 'bg-base-sub'}`}
                                >
                                    <div className={`absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-all duration-300 ${form.isProtected ? 'left-[1.375rem]' : 'left-0.5'}`} />
                                </button>
                            </div>
                            <p className="text-[10px] text-text-muted mt-1 leading-relaxed">
                                前後の滞在スポットの変更や削除によって、この移動予定が自動削除またはリネームされるのを防ぎます。
                            </p>
                        </div>
                    )}

                    {/* メモ */}
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">メモ</label>
                        <textarea
                            className="input min-h-[60px] resize-y"
                            placeholder="ポイントや注意事項など..."
                            value={form.memo}
                            onChange={(e) => updateField('memo', e.target.value)}
                        />
                    </div>

                    {/* Plan B */}
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                            <span className="flex items-center gap-1"><RefreshCw size={10} />代替プラン（Plan B）</span>
                        </label>
                        <input
                            type="text"
                            className="input"
                            placeholder="例: 雨天の場合は錦市場へ"
                            value={form.planB}
                            onChange={(e) => updateField('planB', e.target.value)}
                        />
                    </div>
                </div>
            </Modal>

            {/* ── 削除確認 ── */}
            <ConfirmDialog
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (deleteTarget) deleteItineraryItem(deleteTarget);
                    setDeleteTarget(null);
                }}
                message="この予定を削除しますか？"
            />
        </div>
    );
}
