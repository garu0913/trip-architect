import { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    MapPin,
    Plus,
    Trash2,
    Pencil,
    ArrowLeft,
    Star,
    Heart,
    Minus,
    Wallet,
    Navigation,
    Clock,
    ChevronDown,
} from 'lucide-react';
import { useTripStore } from '../store';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';
import type { PlacePriority } from '../types';

// ── タブ定義 ──
type FilterTab = 'ALL' | PlacePriority;
const TABS: { key: FilterTab; label: string; icon: React.ReactNode }[] = [
    { key: 'ALL', label: 'すべて', icon: <MapPin size={13} strokeWidth={1.5} /> },
    { key: 'MUST', label: '必須', icon: <Star size={13} strokeWidth={1.5} /> },
    { key: 'WISH', label: '行きたい', icon: <Heart size={13} strokeWidth={1.5} /> },
    { key: 'NONE', label: '未定', icon: <Minus size={13} strokeWidth={1.5} /> },
];

const PRIORITY_STYLES: Record<PlacePriority, { badge: string; label: string }> = {
    MUST: { badge: 'badge-must', label: 'MUST' },
    WISH: { badge: 'badge-wish', label: 'WISH' },
    NONE: { badge: 'bg-base-sub text-text-sub', label: '—' },
};

// ── グラデーション ──
const PLACE_GRADIENTS = [
    'linear-gradient(135deg, #B86B52 0%, #D4915E 100%)',
    'linear-gradient(135deg, #8A827B 0%, #B5AFA8 100%)',
    'linear-gradient(135deg, #5C524E 0%, #8A827B 100%)',
    'linear-gradient(135deg, #D4915E 0%, #E6C9A8 100%)',
    'linear-gradient(135deg, #A35D47 0%, #D4915E 100%)',
    'linear-gradient(135deg, #3E3A37 0%, #5C524E 100%)',
];

// ── フォーム ──
interface PlaceFormData {
    name: string;
    imageUrl: string;
    budgetEstimate: string;
    budgetType: 'perPerson' | 'total';
    memo: string;
    address: string;
    priority: PlacePriority;
    estimatedDurationHours: string;
    estimatedDurationMinutes: string;
}

const INITIAL_FORM: PlaceFormData = {
    name: '',
    imageUrl: '',
    budgetEstimate: '',
    budgetType: 'total',
    memo: '',
    address: '',
    priority: 'NONE',
    estimatedDurationHours: '',
    estimatedDurationMinutes: '',
};

function formatDuration(minutes: number): string {
    if (!minutes || minutes <= 0) return '';
    const h = Math.floor(minutes / 60);
    const m = minutes % 60;
    if (h > 0 && m > 0) return `${h}時間${m}分`;
    if (h > 0) return `${h}時間`;
    return `${m}分`;
}

export function PlacesPage() {
    const navigate = useNavigate();
    const {
        trips,
        activeTripId,
        places,
        addPlace,
        updatePlace,
        deletePlace,
    } = useTripStore();

    const activeTrip = trips.find((t) => t.id === activeTripId);
    const [activeTab, setActiveTab] = useState<FilterTab>('ALL');
    const [showFormModal, setShowFormModal] = useState(false);
    const [editingId, setEditingId] = useState<string | null>(null);
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
    const [form, setForm] = useState<PlaceFormData>(INITIAL_FORM);

    const tripPlaces = useMemo(
        () => places.filter((p) => p.tripId === activeTripId),
        [places, activeTripId]
    );

    const filteredPlaces = useMemo(
        () => activeTab === 'ALL' ? tripPlaces : tripPlaces.filter((p) => p.priority === activeTab),
        [tripPlaces, activeTab]
    );

    const tabCounts = useMemo(() => {
        const counts: Record<FilterTab, number> = { ALL: tripPlaces.length, MUST: 0, WISH: 0, NONE: 0 };
        tripPlaces.forEach((p) => { counts[p.priority]++; });
        return counts;
    }, [tripPlaces]);

    // ── 未選択状態 ──
    if (!activeTrip) {
        return (
            <div className="animate-fade-in">
                <div className="mb-12">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">Places</span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">スポット候補</h1>
                </div>
                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-20 h-20 rounded-full bg-base-sub flex items-center justify-center mb-8">
                        <MapPin size={32} className="text-text-muted" strokeWidth={1} />
                    </div>
                    <h2 className="font-display text-lg text-text mb-2">旅行プランを選択してください</h2>
                    <p className="text-sm text-text-sub mb-8">ホームから旅行プランを選択すると、スポット候補を管理できます。</p>
                    <button onClick={() => navigate('/')} className="btn-ghost">
                        <ArrowLeft size={15} />ホームへ戻る
                    </button>
                </div>
            </div>
        );
    }

    // ── フォーム操作 ──
    const updateField = <K extends keyof PlaceFormData>(field: K, value: PlaceFormData[K]) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    const openCreateModal = () => {
        setForm(INITIAL_FORM);
        setEditingId(null);
        setShowFormModal(true);
    };

    const openEditModal = (placeId: string) => {
        const place = places.find((p) => p.id === placeId);
        if (!place) return;
        setForm({
            name: place.name,
            imageUrl: place.imageUrl,
            budgetEstimate: place.budgetEstimate ? String(place.budgetEstimate) : '',
            budgetType: place.budgetType || 'total',
            memo: place.memo,
            address: place.address,
            priority: place.priority,
            estimatedDurationHours: place.estimatedDuration ? String(Math.floor(place.estimatedDuration / 60)) : '',
            estimatedDurationMinutes: place.estimatedDuration ? String(place.estimatedDuration % 60) : '',
        });
        setEditingId(placeId);
        setShowFormModal(true);
    };

    const handleSave = () => {
        if (!form.name.trim() || !activeTripId) return;
        const data = {
            tripId: activeTripId,
            name: form.name.trim(),
            imageUrl: form.imageUrl.trim(),
            budgetEstimate: Number(form.budgetEstimate) || 0,
            budgetType: form.budgetType,
            memo: form.memo.trim(),
            address: form.address.trim(),
            priority: form.priority,
            estimatedDuration: ((Number(form.estimatedDurationHours) || 0) * 60) + (Number(form.estimatedDurationMinutes) || 0) || undefined,
        };

        if (editingId) {
            updatePlace(editingId, data);
        } else {
            addPlace(data); // 以前の missions: [] は削除されています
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
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">Places</span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">スポット候補</h1>
                    <p className="mt-2 text-sm text-text-sub">{tripPlaces.length} 件のスポット</p>
                </div>
                <button onClick={openCreateModal} className="btn-accent">
                    <Plus size={16} />
                    <span className="hidden sm:inline">スポット追加</span>
                </button>
            </div>

            {/* ── フィルタータブ ── */}
            <div className="flex items-center gap-1 mb-8 overflow-x-auto pb-1">
                {TABS.map((tab) => (
                    <button
                        key={tab.key}
                        onClick={() => setActiveTab(tab.key)}
                        className={`inline-flex items-center gap-1.5 px-4 py-2 text-xs tracking-wide transition-all duration-300 shrink-0 ${activeTab === tab.key
                            ? 'bg-dark-panel text-white'
                            : 'bg-base-sub text-text-sub hover:text-text'
                            }`}
                    >
                        {tab.icon}
                        {tab.label}
                        <span className={`ml-1 text-[10px] ${activeTab === tab.key ? 'text-white/60' : 'text-text-muted'}`}>
                            {tabCounts[tab.key]}
                        </span>
                    </button>
                ))}
            </div>

            {/* ── 空状態 ── */}
            {filteredPlaces.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                    <div className="w-16 h-16 rounded-full bg-base-sub flex items-center justify-center mb-6">
                        <MapPin size={24} className="text-text-muted" strokeWidth={1.5} />
                    </div>
                    <p className="text-sm text-text-sub mb-2">
                        {activeTab === 'ALL' ? 'スポット候補がまだありません' : `「${TABS.find(t => t.key === activeTab)?.label}」のスポットがありません`}
                    </p>
                    {activeTab === 'ALL' && (
                        <button onClick={openCreateModal} className="mt-4 btn-ghost">
                            <Plus size={14} />最初のスポットを追加
                        </button>
                    )}
                </div>
            )}

            {/* ── カードグリッド ── */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {filteredPlaces.map((place, index) => {
                    return (
                        <div key={place.id} className="card-trip flex flex-col group">
                            {/* サムネイル */}
                            <div
                                className="relative h-32 flex items-end"
                                style={{
                                    background: place.imageUrl
                                        ? `url(${place.imageUrl}) center/cover`
                                        : PLACE_GRADIENTS[index % PLACE_GRADIENTS.length],
                                }}
                            >
                                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                                {/* 優先度バッジ */}
                                <div className="absolute top-3 left-3">
                                    <span className={`badge ${PRIORITY_STYLES[place.priority].badge}`}>
                                        {PRIORITY_STYLES[place.priority].label}
                                    </span>
                                </div>

                                {/* アクションボタン */}
                                <div className="absolute top-3 right-3 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                    <button
                                        onClick={(e) => { e.stopPropagation(); openEditModal(place.id); }}
                                        className="p-1.5 bg-white/10 backdrop-blur-sm text-white/70 hover:text-white hover:bg-white/20 transition-all duration-300 rounded-full"
                                        title="編集"
                                    >
                                        <Pencil size={12} />
                                    </button>
                                    <button
                                        onClick={(e) => { e.stopPropagation(); setDeleteTarget(place.id); }}
                                        className="p-1.5 bg-white/10 backdrop-blur-sm text-white/70 hover:text-white hover:bg-white/20 transition-all duration-300 rounded-full"
                                        title="削除"
                                    >
                                        <Trash2 size={12} />
                                    </button>
                                </div>

                                {/* スポット名 */}
                                <div className="relative z-10 p-3 w-full">
                                    <h3 className="font-display text-base text-white leading-tight truncate">
                                        {place.name}
                                    </h3>
                                </div>
                            </div>

                            {/* カード本体 */}
                            <div className="p-4 flex flex-col flex-1">
                                <div className="space-y-2 mb-3">
                                    {/* 1行目: 住所 */}
                                    <div className="flex items-start gap-1.5 text-xs text-text-sub">
                                        <Navigation size={12} className="shrink-0 mt-0.5 text-text-muted" strokeWidth={1.5} />
                                        <span className="truncate leading-tight">
                                            {place.address || <span className="text-text-muted/50">住所未設定</span>}
                                        </span>
                                    </div>

                                    {/* 2行目: 費用と滞在時間 */}
                                    <div className="flex items-center gap-4 text-xs text-text-sub">
                                        <div className="flex items-center gap-1.5">
                                            <Wallet size={12} className="text-text-muted" strokeWidth={1.5} />
                                            <span>
                                                {place.budgetEstimate > 0
                                                    ? `¥${place.budgetEstimate.toLocaleString()}`
                                                    : <span className="text-text-muted/50">費用未設定</span>}
                                                {place.budgetEstimate > 0 && (
                                                    <span className="text-[10px] text-text-muted ml-0.5">
                                                        {place.budgetType === 'perPerson' ? '/ 人' : '/ 合計'}
                                                    </span>
                                                )}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <Clock size={12} className="text-text-muted" strokeWidth={1.5} />
                                            <span>
                                                {place.estimatedDuration && place.estimatedDuration > 0
                                                    ? formatDuration(place.estimatedDuration)
                                                    : <span className="text-text-muted/50">時間未設定</span>}
                                            </span>
                                        </div>
                                    </div>
                                </div>

                                {/* メモ */}
                                {place.memo && (
                                    <p className="text-xs text-text-muted leading-relaxed line-clamp-2 mt-auto border-t border-edge pt-3">
                                        {place.memo}
                                    </p>
                                )}
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* ── 作成/編集モーダル ── */}
            <Modal
                isOpen={showFormModal}
                onClose={() => { setShowFormModal(false); setEditingId(null); setForm(INITIAL_FORM); }}
                title={editingId ? 'スポットを編集' : '新しいスポット'}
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
                            disabled={!form.name.trim()}
                            className="btn-accent flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                            <MapPin size={14} />
                            {editingId ? '保存' : '追加'}
                        </button>
                    </div>
                }
            >
                <div className="space-y-4">
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                            スポット名 <span className="text-accent">*</span>
                        </label>
                        <input
                            type="text"
                            className="input"
                            placeholder="例: 伏見稲荷大社"
                            value={form.name}
                            onChange={(e) => updateField('name', e.target.value)}
                            autoFocus
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">優先度</label>
                        <div className="flex gap-2">
                            {(['MUST', 'WISH', 'NONE'] as PlacePriority[]).map((p) => (
                                <button
                                    key={p}
                                    onClick={() => updateField('priority', p)}
                                    className={`flex-1 py-2 text-xs tracking-wide text-center transition-all duration-300 ${form.priority === p
                                        ? p === 'MUST' ? 'bg-accent text-white' : p === 'WISH' ? 'bg-warm-alert text-white' : 'bg-dark-panel text-white'
                                        : 'bg-base-sub text-text-sub hover:text-text'
                                        }`}
                                >
                                    {p === 'MUST' ? '必須' : p === 'WISH' ? '行きたい' : '未定'}
                                </button>
                            ))}
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">住所・エリア</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="例: 京都市伏見区"
                            value={form.address}
                            onChange={(e) => updateField('address', e.target.value)}
                        />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">予算目安</label>
                            <div className="flex items-stretch gap-2">
                                <input
                                    type="number"
                                    className="input flex-1 min-w-0"
                                    placeholder="例: 500"
                                    value={form.budgetEstimate}
                                    onChange={(e) => updateField('budgetEstimate', e.target.value)}
                                />
                                <div className="relative shrink-0">
                                    <select
                                        className="input w-[76px] pl-2 pr-6 appearance-none bg-base-sub/50 border-transparent text-xs"
                                        value={form.budgetType}
                                        onChange={(e) => updateField('budgetType', e.target.value as 'perPerson' | 'total')}
                                    >
                                        <option value="perPerson">/ 一人</option>
                                        <option value="total">/ 合計</option>
                                    </select>
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-text-muted">
                                        <ChevronDown size={12} />
                                    </div>
                                </div>
                            </div>
                        </div>
                        <div>
                            <label className="block text-xs text-text-sub mb-1.5 tracking-wide">滞在時間の目安</label>
                            <div className="flex items-center gap-2">
                                <div className="flex items-center gap-1.5 flex-1">
                                    <input
                                        type="number"
                                        className="input w-full text-center px-1"
                                        placeholder="1"
                                        min="0"
                                        value={form.estimatedDurationHours}
                                        onChange={(e) => updateField('estimatedDurationHours', e.target.value)}
                                    />
                                    <span className="text-xs text-text-sub shrink-0">時間</span>
                                </div>
                                <div className="flex items-center gap-1.5 flex-1">
                                    <input
                                        type="number"
                                        className="input w-full text-center px-1"
                                        placeholder="30"
                                        min="0"
                                        max="59"
                                        value={form.estimatedDurationMinutes}
                                        onChange={(e) => updateField('estimatedDurationMinutes', e.target.value)}
                                    />
                                    <span className="text-xs text-text-sub shrink-0">分</span>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">画像URL</label>
                        <input
                            type="text"
                            className="input"
                            placeholder="https://..."
                            value={form.imageUrl}
                            onChange={(e) => updateField('imageUrl', e.target.value)}
                        />
                    </div>

                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">メモ</label>
                        <textarea
                            className="input min-h-[60px] resize-y"
                            placeholder="ポイントや注意事項など..."
                            value={form.memo}
                            onChange={(e) => updateField('memo', e.target.value)}
                        />
                    </div>
                </div>
            </Modal>

            {/* ── 削除確認 ── */}
            <ConfirmDialog
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (deleteTarget) deletePlace(deleteTarget);
                    setDeleteTarget(null);
                }}
                message="このスポット候補を削除しますか？"
            />
        </div>
    );
}
