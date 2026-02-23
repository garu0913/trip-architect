// ── 旅行プラン ──
export interface Trip {
    id: string;
    title: string;
    startDate: string;          // ISO date string
    endDate: string;
    budget: number;
    members: string[];
    thumbnail: string;          // URL or empty
    memo: string;
    createdAt: string;
}

// ── スポット候補 ──
export type PlacePriority = 'MUST' | 'WISH' | 'NONE';



export interface Place {
    id: string;
    tripId: string;
    name: string;
    imageUrl: string;
    budgetEstimate: number;
    memo: string;
    address: string;
    priority: PlacePriority;
    estimatedDuration?: number;  // 滞在時間の目安（分）
    budgetType?: 'perPerson' | 'total'; // 一人当たりか合計か
}

// ── 行程表 ──
export type TransportMode = 'walk' | 'train' | 'car' | 'bus' | 'plane' | 'other';

export interface ItineraryItem {
    id: string;
    tripId: string;
    date: string;              // ISO date string
    type: 'stay' | 'move';
    title: string;
    startTime: string;         // HH:mm
    endTime: string;           // HH:mm
    duration?: number;         // 所要時間（分）
    fixedStartTime?: boolean;  // 開始時刻固定（予約等）
    placeId?: string;
    transportMode?: TransportMode;
    memo: string;
    planB?: string;            // 代替案
    order: number;
    isProtected?: boolean;     // 自動作成・削除から保護
}

// ── 移動・交通ログ ──
export interface TransitLog {
    id: string;
    tripId: string;
    date: string;
    departureTime?: string;
    departureIC: string;
    arrivalIC: string;
    fare: number;
    durationMinutes: number;
    paidBy: string;            // メンバー名
    memo: string;
}

// ── 支出記録 ──
export type ExpenseCategory = '食費' | '交通費' | '宿泊' | '観光' | 'お土産' | 'その他';

export interface Expense {
    id: string;
    tripId: string;
    date: string;
    time?: string;             // 時間
    amount: number;
    category: ExpenseCategory;
    memo: string;
    paidBy: string;            // 支払った人
    beneficiaries: string[];   // 対象者（複数選択可）
    receiptUrl: string;
}
