import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
    Plus,
    MapPin,
    Users,
    Calendar,
    Wallet,
    Trash2,
    Compass,
} from 'lucide-react';
import { useTripStore } from '../store';
import { Modal } from '../components/Modal';
import { ConfirmDialog } from '../components/ConfirmDialog';

// ── グラデーションプレースホルダー ──
const GRADIENTS = [
    'linear-gradient(135deg, #B86B52 0%, #D4915E 100%)',
    'linear-gradient(135deg, #5C524E 0%, #8A827B 100%)',
    'linear-gradient(135deg, #A35D47 0%, #B86B52 50%, #D4915E 100%)',
    'linear-gradient(135deg, #3E3A37 0%, #5C524E 100%)',
    'linear-gradient(135deg, #D4915E 0%, #E6C9A8 100%)',
    'linear-gradient(135deg, #8A827B 0%, #B5AFA8 100%)',
];

function getGradient(index: number) {
    return GRADIENTS[index % GRADIENTS.length];
}

// ── 日付フォーマット ──
function formatDateRange(start: string, end: string) {
    if (!start && !end) return '日程未定';
    const fmt = (d: string) => {
        if (!d) return '';
        const date = new Date(d);
        return `${date.getMonth() + 1}/${date.getDate()}`;
    };
    const startYear = start ? new Date(start).getFullYear() : '';
    return `${startYear} ${fmt(start)} — ${fmt(end)}`;
}

// ── 新規プラン作成フォーム ──
interface TripFormData {
    title: string;
    startDate: string;
    endDate: string;
    budget: string;
    members: string;
    memo: string;
}

const INITIAL_FORM: TripFormData = {
    title: '',
    startDate: '',
    endDate: '',
    budget: '',
    members: '',
    memo: '',
};

export function HomePage() {
    const navigate = useNavigate();
    const { trips, setActiveTrip, addTrip, deleteTrip } = useTripStore();
    const [showCreateModal, setShowCreateModal] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
    const [form, setForm] = useState<TripFormData>(INITIAL_FORM);

    const handleCreate = () => {
        if (!form.title.trim()) return;
        const id = addTrip({
            title: form.title.trim(),
            startDate: form.startDate,
            endDate: form.endDate,
            budget: Number(form.budget) || 0,
            members: form.members
                .split(/[,、]/)
                .map((m) => m.trim())
                .filter(Boolean),
            thumbnail: '',
            memo: form.memo.trim(),
        });
        setActiveTrip(id);
        setForm(INITIAL_FORM);
        setShowCreateModal(false);
        navigate('/dashboard');
    };

    const handleCardClick = (tripId: string) => {
        setActiveTrip(tripId);
        navigate('/dashboard');
    };

    const updateField = (field: keyof TripFormData, value: string) => {
        setForm((prev) => ({ ...prev, [field]: value }));
    };

    // ── 空状態 ──
    if (trips.length === 0) {
        return (
            <div className="animate-fade-in">
                <div className="mb-12">
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">
                        Home
                    </span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">
                        旅のプラン
                    </h1>
                </div>

                <div className="flex flex-col items-center justify-center py-24 text-center">
                    <div className="w-20 h-20 rounded-full bg-base-sub flex items-center justify-center mb-8">
                        <Compass size={32} className="text-text-muted" strokeWidth={1} />
                    </div>
                    <h2 className="font-display text-lg text-text mb-2">
                        最初の旅行プランを作成しましょう
                    </h2>
                    <p className="text-sm text-text-sub mb-10 max-w-sm">
                        旅の計画をまとめて管理。スポット候補、行程表、予算管理まで一元的に。
                    </p>
                    <button
                        onClick={() => setShowCreateModal(true)}
                        className="btn-accent"
                    >
                        <Plus size={16} />
                        新しい旅行プランを作成
                    </button>
                </div>

                {/* 作成モーダル */}
                <CreateTripModal
                    isOpen={showCreateModal}
                    onClose={() => { setShowCreateModal(false); setForm(INITIAL_FORM); }}
                    form={form}
                    updateField={updateField}
                    onCreate={handleCreate}
                />
            </div>
        );
    }

    // ── 一覧表示 ──
    return (
        <div className="animate-fade-in">
            <div className="flex items-end justify-between mb-10">
                <div>
                    <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-2">
                        Home
                    </span>
                    <h1 className="font-display text-2xl sm:text-3xl text-text">
                        旅のプラン
                    </h1>
                    <p className="mt-2 text-sm text-text-sub">
                        {trips.length} 件のプラン
                    </p>
                </div>
                <button
                    onClick={() => setShowCreateModal(true)}
                    className="btn-accent"
                >
                    <Plus size={16} />
                    <span className="hidden sm:inline">新規作成</span>
                </button>
            </div>

            {/* グリッド */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {trips.map((trip, index) => (
                    <div
                        key={trip.id}
                        className="card-trip stagger-child group"
                        onClick={() => handleCardClick(trip.id)}
                    >
                        {/* サムネイル */}
                        <div
                            className="relative h-36 flex items-end"
                            style={{
                                background: trip.thumbnail
                                    ? `url(${trip.thumbnail}) center/cover`
                                    : getGradient(index),
                            }}
                        >
                            {/* オーバーレイ */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />

                            {/* 削除ボタン */}
                            <button
                                onClick={(e) => {
                                    e.stopPropagation();
                                    setDeleteTarget(trip.id);
                                }}
                                className="absolute top-3 right-3 p-2 bg-white/10 backdrop-blur-sm text-white/70 hover:text-white hover:bg-white/20 transition-all duration-300 opacity-0 group-hover:opacity-100"
                                title="削除"
                            >
                                <Trash2 size={14} />
                            </button>

                            {/* タイトルオーバーレイ */}
                            <div className="relative z-10 p-4 w-full">
                                <h3 className="font-display text-lg text-white leading-tight">
                                    {trip.title}
                                </h3>
                            </div>
                        </div>

                        {/* カード情報 */}
                        <div className="p-5">
                            <div className="flex items-center gap-4 text-xs text-text-sub">
                                <span className="inline-flex items-center gap-1.5">
                                    <Calendar size={13} strokeWidth={1.5} />
                                    {formatDateRange(trip.startDate, trip.endDate)}
                                </span>
                            </div>

                            <div className="flex items-center gap-4 mt-3 text-xs text-text-sub">
                                {trip.members && trip.members.length > 0 && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Users size={13} strokeWidth={1.5} />
                                        {trip.members.length}名
                                    </span>
                                )}
                                {trip.budget > 0 && (
                                    <span className="inline-flex items-center gap-1.5">
                                        <Wallet size={13} strokeWidth={1.5} />
                                        ¥{trip.budget.toLocaleString()}
                                    </span>
                                )}
                            </div>

                            {trip.memo && (
                                <p className="mt-3 text-xs text-text-muted line-clamp-2 leading-relaxed">
                                    {trip.memo}
                                </p>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {/* 作成モーダル */}
            <CreateTripModal
                isOpen={showCreateModal}
                onClose={() => { setShowCreateModal(false); setForm(INITIAL_FORM); }}
                form={form}
                updateField={updateField}
                onCreate={handleCreate}
            />

            {/* 削除確認 */}
            <ConfirmDialog
                isOpen={deleteTarget !== null}
                onClose={() => setDeleteTarget(null)}
                onConfirm={() => {
                    if (deleteTarget) deleteTrip(deleteTarget);
                    setDeleteTarget(null);
                }}
                message="この旅行プランとそれに紐づくすべてのデータ（スポット、行程、支出記録）が削除されます。この操作は取り消せません。"
            />
        </div>
    );
}

// ── 作成モーダルコンポーネント ──
function CreateTripModal({
    isOpen,
    onClose,
    form,
    updateField,
    onCreate,
}: {
    isOpen: boolean;
    onClose: () => void;
    form: TripFormData;
    updateField: (field: keyof TripFormData, value: string) => void;
    onCreate: () => void;
}) {
    return (
        <Modal isOpen={isOpen} onClose={onClose} title="新しい旅行プラン">
            <div className="space-y-5">
                {/* タイトル */}
                <div>
                    <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                        タイトル <span className="text-accent">*</span>
                    </label>
                    <input
                        type="text"
                        className="input"
                        placeholder="例: 京都・奈良 春の旅"
                        value={form.title}
                        onChange={(e) => updateField('title', e.target.value)}
                        autoFocus
                    />
                </div>

                {/* 日程 */}
                <div className="grid grid-cols-2 gap-4">
                    <div>
                        <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                            開始日
                        </label>
                        <input
                            type="date"
                            className="input"
                            value={form.startDate}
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
                            value={form.endDate}
                            onChange={(e) => updateField('endDate', e.target.value)}
                        />
                    </div>
                </div>

                {/* 予算 */}
                <div>
                    <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                        予算（円）
                    </label>
                    <input
                        type="number"
                        className="input"
                        placeholder="例: 150000"
                        value={form.budget}
                        onChange={(e) => updateField('budget', e.target.value)}
                    />
                </div>

                {/* メンバー */}
                <div>
                    <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                        メンバー
                    </label>
                    <input
                        type="text"
                        className="input"
                        placeholder="カンマ区切り: 太郎, 花子, 次郎"
                        value={form.members}
                        onChange={(e) => updateField('members', e.target.value)}
                    />
                </div>

                {/* メモ */}
                <div>
                    <label className="block text-xs text-text-sub mb-1.5 tracking-wide">
                        メモ
                    </label>
                    <textarea
                        className="input min-h-[80px] resize-none"
                        placeholder="旅行のテーマや目的など..."
                        value={form.memo}
                        onChange={(e) => updateField('memo', e.target.value)}
                        rows={3}
                    />
                </div>

                {/* アクション */}
                <div className="flex items-center gap-3 pt-3">
                    <button onClick={onClose} className="btn-ghost flex-1 justify-center">
                        キャンセル
                    </button>
                    <button
                        onClick={onCreate}
                        disabled={!form.title.trim()}
                        className="btn-accent flex-1 justify-center disabled:opacity-40 disabled:cursor-not-allowed disabled:transform-none"
                    >
                        <MapPin size={15} />
                        作成する
                    </button>
                </div>
            </div>
        </Modal>
    );
}
