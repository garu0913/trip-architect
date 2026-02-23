import { NavLink, useLocation } from 'react-router-dom';
import {
    Home,
    LayoutDashboard,
    MapPin,
    CalendarRange,
    Car,
    Wallet,
    ChevronLeft,
} from 'lucide-react';
import { useTripStore } from '../store';

// ── 旅行詳細ナビ（旅行選択後に表示） ──
const tripNavItems = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard', labelJa: 'ダッシュボード' },
    { to: '/places', icon: MapPin, label: 'Places', labelJa: 'スポット候補' },
    { to: '/itinerary', icon: CalendarRange, label: 'Itinerary', labelJa: '行程表' },
    { to: '/transit', icon: Car, label: 'Transit', labelJa: '移動ログ' },
    { to: '/finance', icon: Wallet, label: 'Finance', labelJa: '予算管理' },
];

export function Sidebar({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const { trips, activeTripId } = useTripStore();
    const activeTrip = trips.find((t) => t.id === activeTripId);
    const location = useLocation();
    const isHome = location.pathname === '/';

    return (
        <>
            {/* Mobile Overlay */}
            {open && (
                <div
                    className="fixed inset-0 bg-text/10 backdrop-blur-[2px] z-30 lg:hidden"
                    onClick={onClose}
                />
            )}

            {/* Sidebar */}
            <aside
                className={`
          fixed top-16 left-0 z-40 h-[calc(100vh-4rem)]
          w-60 bg-surface border-r border-edge
          transform transition-transform duration-300 ease-out
          lg:translate-x-0
          ${open ? 'translate-x-0' : '-translate-x-full'}
        `}
            >
                <nav className="flex flex-col py-8 px-4 h-full">
                    {/* ── ホームリンク（常に表示） ── */}
                    <div className="mb-2">
                        <NavLink
                            to="/"
                            end
                            onClick={onClose}
                            className={({ isActive }) =>
                                `group flex items-center gap-3 px-3 py-3 mb-0.5 text-sm transition-all duration-300 ${isActive
                                    ? 'text-text bg-base-sub border-l-2 border-accent -ml-px'
                                    : 'text-text-sub hover:text-text hover:bg-base/60'
                                }`
                            }
                        >
                            <Home
                                size={17}
                                strokeWidth={1.5}
                                className="shrink-0 transition-colors duration-300 group-hover:text-accent"
                            />
                            <div className="flex flex-col">
                                <span className="text-[10px] tracking-editorial uppercase opacity-60">
                                    Home
                                </span>
                                <span className="text-[13px]">旅行プラン一覧</span>
                            </div>
                        </NavLink>
                    </div>

                    {/* ── 旅行選択中：詳細ナビ ── */}
                    {activeTrip && !isHome && (
                        <div className="animate-fade-in">
                            {/* 区切り線 */}
                            <div className="mx-3 border-t border-edge mb-4" />

                            {/* アクティブ旅行名 */}
                            <div className="px-3 mb-4">
                                <span className="text-[10px] tracking-editorial text-text-muted uppercase block mb-1">
                                    Active Trip
                                </span>
                                <p className="font-display text-sm text-text leading-snug truncate">
                                    {activeTrip.title}
                                </p>
                                {activeTrip.startDate && (
                                    <p className="text-[11px] text-text-muted mt-0.5">
                                        {new Date(activeTrip.startDate).getMonth() + 1}/{new Date(activeTrip.startDate).getDate()}
                                        {activeTrip.endDate && (
                                            <> — {new Date(activeTrip.endDate).getMonth() + 1}/{new Date(activeTrip.endDate).getDate()}</>
                                        )}
                                    </p>
                                )}
                            </div>

                            {/* 一覧に戻るリンク */}
                            <NavLink
                                to="/"
                                onClick={onClose}
                                className="group flex items-center gap-2 px-3 py-2 mb-3 text-xs text-text-muted hover:text-accent transition-colors duration-300"
                            >
                                <ChevronLeft size={14} className="transition-transform duration-300 group-hover:-translate-x-0.5" />
                                プラン一覧に戻る
                            </NavLink>

                            {/* 詳細ナビゲーション */}
                            <div className="mb-3 px-3">
                                <span className="text-[10px] tracking-editorial text-text-muted uppercase">
                                    Trip Details
                                </span>
                            </div>

                            {tripNavItems.map((item) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}
                                    onClick={onClose}
                                    className={({ isActive }) =>
                                        `group flex items-center gap-3 px-3 py-3 mb-0.5 text-sm transition-all duration-300 ${isActive
                                            ? 'text-text bg-base-sub border-l-2 border-accent -ml-px'
                                            : 'text-text-sub hover:text-text hover:bg-base/60'
                                        }`
                                    }
                                >
                                    <item.icon
                                        size={17}
                                        strokeWidth={1.5}
                                        className="shrink-0 transition-colors duration-300 group-hover:text-accent"
                                    />
                                    <div className="flex flex-col">
                                        <span className="text-[10px] tracking-editorial uppercase opacity-60">
                                            {item.label}
                                        </span>
                                        <span className="text-[13px]">{item.labelJa}</span>
                                    </div>
                                </NavLink>
                            ))}
                        </div>
                    )}

                    {/* ── ホーム画面かつ旅行未選択時のヒント ── */}
                    {(!activeTrip || isHome) && (
                        <div className="mt-6 px-3 animate-fade-in">
                            <div className="mx-0 border-t border-edge mb-4" />
                            <p className="text-[11px] text-text-muted leading-relaxed">
                                旅行プランを選択すると、ダッシュボード・スポット候補・行程表などの詳細メニューが表示されます。
                            </p>
                        </div>
                    )}

                    {/* Spacer */}
                    <div className="flex-1" />

                    {/* Footer */}
                    <div className="p-4 border-t border-edge mt-auto">
                        <p className="text-[10px] text-text-muted text-center tracking-editorial">
                            TRIP ARCHITECT v1.0
                        </p>
                    </div>
                </nav>
            </aside>
        </>
    );
}
