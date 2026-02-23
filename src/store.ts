import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Trip, Place, ItineraryItem, TransitLog, Expense } from './types';
import { db } from './firebase';
import { doc, setDoc, deleteDoc, writeBatch } from 'firebase/firestore';

// ── ヘルパー ──
const generateId = (): string => {
    // crypto.randomUUID() はセキュアコンテキスト（HTTPS/localhost）でのみ利用可能
    // HTTP + ネットワークIPアドレスでは使えないためフォールバックを用意
    if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
        try {
            return crypto.randomUUID();
        } catch (e) {
            // fall through
        }
    }
    // フォールバック: ランダムなUUID v4を手動生成
    return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
        const r = (Math.random() * 16) | 0;
        const v = c === 'x' ? r : (r & 0x3) | 0x8;
        return v.toString(16);
    });
};

// ── Firestore Sync Helper ──
// const syncDoc = (pathSegments: string[], data: any) => {
//     if (!db) return;
//     setDoc(doc(db, ...pathSegments), data, { merge: true }).catch(console.error);
// };
// const delDoc = (pathSegments: string[]) => {
//     if (!db) return;
//     deleteDoc(doc(db, ...pathSegments)).catch(console.error);
// };

// undefinedフィールドを除去（FirestoreはundefinedをsetDocに渡すとエラーになる）
const cleanData = (data: any): any => {
    if (data === null || data === undefined) return {};
    if (Array.isArray(data)) return data.map(cleanData);
    if (typeof data === 'object') {
        const cleaned: any = {};
        for (const [key, value] of Object.entries(data)) {
            if (value !== undefined) {
                cleaned[key] = typeof value === 'object' && value !== null ? cleanData(value) : value;
            }
        }
        return cleaned;
    }
    return data;
};

const syncDoc = (collectionName: string, id: string, data: any, tripId?: string) => {
    try {
        if (!db) return;
        const cleaned = cleanData(data);
        if (collectionName === 'trips') {
            setDoc(doc(db, 'trips', id), cleaned, { merge: true }).catch((e) => console.error('syncDoc trips error:', e));
        } else if (tripId) {
            setDoc(doc(db, 'trips', tripId, collectionName, id), cleaned, { merge: true }).catch((e) => console.error('syncDoc subcollection error:', e));
        }
    } catch (e) {
        console.error('syncDoc error:', e);
    }
};

const delDoc = (collectionName: string, id: string, tripId?: string) => {
    try {
        if (!db) return;
        if (collectionName === 'trips') {
            deleteDoc(doc(db, 'trips', id)).catch(() => { });
        } else if (tripId) {
            deleteDoc(doc(db, 'trips', tripId, collectionName, id)).catch(() => { });
        }
    } catch (e) {
        // Firestore sync failure should never break the app
    }
};

// ── ストア型定義 ──
interface TripStore {
    // --- データ ---
    trips: Trip[];
    activeTripId: string | null;
    places: Place[];
    itinerary: ItineraryItem[];
    transitLogs: TransitLog[];
    expenses: Expense[];

    // --- Trip CRUD ---
    addTrip: (trip: Omit<Trip, 'id' | 'createdAt'>) => string;
    updateTrip: (id: string, data: Partial<Trip>) => void;
    deleteTrip: (id: string) => void;
    setActiveTrip: (id: string | null) => void;

    // --- Places ---
    addPlace: (place: Omit<Place, 'id'>) => void;
    updatePlace: (id: string, data: Partial<Place>) => void;
    deletePlace: (id: string) => void;

    // --- Itinerary ---
    addItineraryItem: (item: Omit<ItineraryItem, 'id'>) => void;
    updateItineraryItem: (id: string, data: Partial<ItineraryItem>) => void;
    deleteItineraryItem: (id: string) => void;
    reorderItinerary: (items: ItineraryItem[]) => void;

    // --- Transit ---
    addTransitLog: (log: Omit<TransitLog, 'id'>) => void;
    updateTransitLog: (id: string, data: Partial<TransitLog>) => void;
    deleteTransitLog: (id: string) => void;

    // --- Expense ---
    addExpense: (expense: Omit<Expense, 'id'>) => void;
    updateExpense: (id: string, data: Partial<Expense>) => void;
    deleteExpense: (id: string) => void;

    // --- Data I/O ---
    exportAllData: () => string;
    exportTripData: (tripId: string) => string;
    importData: (json: string) => void;
}

export const useTripStore = create<TripStore>()(
    persist(
        (set, get) => ({
            // ── 初期データ ──
            trips: [],
            activeTripId: null,
            places: [],
            itinerary: [],
            transitLogs: [],
            expenses: [],

            // ── Trip CRUD ──
            addTrip: (tripData) => {
                const id = generateId();
                const newTrip: Trip = {
                    ...tripData,
                    id,
                    createdAt: new Date().toISOString(),
                };
                set((s) => ({ trips: [...s.trips, newTrip], activeTripId: id }));
                syncDoc('trips', id, newTrip);
                return id;
            },

            updateTrip: (id, data) => {
                set((s) => ({
                    trips: s.trips.map((t) => (t.id === id ? { ...t, ...data } : t)),
                }));
                syncDoc('trips', id, data);
            },

            deleteTrip: (id) => {
                set((s) => ({
                    trips: s.trips.filter((t) => t.id !== id),
                    activeTripId: s.activeTripId === id ? null : s.activeTripId,
                    places: s.places.filter((p) => p.tripId !== id),
                    itinerary: s.itinerary.filter((i) => i.tripId !== id),
                    transitLogs: s.transitLogs.filter((t) => t.tripId !== id),
                    expenses: s.expenses.filter((e) => e.tripId !== id),
                }));
                delDoc('trips', id);
            },

            setActiveTrip: (id) => set({ activeTripId: id }),

            // ── Places ──
            addPlace: (placeData) => {
                const id = generateId();
                const newPlace = { ...placeData, id };
                set((s) => ({ places: [...s.places, newPlace] }));
                syncDoc('places', id, newPlace, newPlace.tripId);
            },

            updatePlace: (id, data) => {
                set((s) => ({
                    places: s.places.map((p) => (p.id === id ? { ...p, ...data } : p)),
                }));
                const state = get();
                const target = state.places.find(p => p.id === id);
                if (target) syncDoc('places', id, data, target.tripId);
            },

            deletePlace: (id) => {
                const state = get();
                const target = state.places.find(p => p.id === id);
                set((s) => ({ places: s.places.filter((p) => p.id !== id) }));
                if (target) delDoc('places', id, target.tripId);
            },

            // ── Itinerary ──
            addItineraryItem: (itemData) => {
                const id = generateId();
                const newItem = { ...itemData, id };
                set((s) => ({ itinerary: [...s.itinerary, newItem] }));
                syncDoc('itinerary', id, newItem, newItem.tripId);
            },

            updateItineraryItem: (id, data) => {
                set((s) => ({
                    itinerary: s.itinerary.map((i) => (i.id === id ? { ...i, ...data } : i)),
                }));
                const state = get();
                const target = state.itinerary.find(i => i.id === id);
                if (target) syncDoc('itinerary', id, data, target.tripId);
            },

            deleteItineraryItem: (id) => {
                const state = get();
                const target = state.itinerary.find(i => i.id === id);
                set((s) => ({ itinerary: s.itinerary.filter((i) => i.id !== id) }));
                if (target) delDoc('itinerary', id, target.tripId);
            },

            reorderItinerary: (items) => {
                set({ itinerary: items });
                const tripId = get().activeTripId;
                if (!tripId || !db) return;

                const batch = writeBatch(db);
                items.filter(i => i.tripId === tripId).forEach((item) => {
                    batch.set(doc(db, 'trips', tripId, 'itinerary', item.id), item, { merge: true });
                });
                batch.commit().catch(console.error);
            },

            // ── Transit ──
            addTransitLog: (logData) => {
                const id = generateId();
                const newLog = { ...logData, id };
                set((s) => ({ transitLogs: [...s.transitLogs, newLog] }));
                syncDoc('transitLogs', id, newLog, newLog.tripId);
            },

            updateTransitLog: (id, data) => {
                set((s) => ({
                    transitLogs: s.transitLogs.map((t) => (t.id === id ? { ...t, ...data } : t)),
                }));
                const state = get();
                const target = state.transitLogs.find(t => t.id === id);
                if (target) syncDoc('transitLogs', id, data, target.tripId);
            },

            deleteTransitLog: (id) => {
                const state = get();
                const target = state.transitLogs.find(t => t.id === id);
                set((s) => ({ transitLogs: s.transitLogs.filter((t) => t.id !== id) }));
                if (target) delDoc('transitLogs', id, target.tripId);
            },

            // ── Expense ──
            addExpense: (expenseData) => {
                const id = generateId();
                const newExpense = { ...expenseData, id };
                set((s) => ({ expenses: [...s.expenses, newExpense] }));
                syncDoc('expenses', id, newExpense, newExpense.tripId);
            },

            updateExpense: (id, data) => {
                set((s) => ({
                    expenses: s.expenses.map((e) => (e.id === id ? { ...e, ...data } : e)),
                }));
                const state = get();
                const target = state.expenses.find(e => e.id === id);
                if (target) syncDoc('expenses', id, data, target.tripId);
            },

            deleteExpense: (id) => {
                const state = get();
                const target = state.expenses.find(e => e.id === id);
                set((s) => ({ expenses: s.expenses.filter((e) => e.id !== id) }));
                if (target) delDoc('expenses', id, target.tripId);
            },

            // ── Data I/O ──
            exportAllData: () => {
                const { trips, places, itinerary, transitLogs, expenses } = get();
                return JSON.stringify({ trips, places, itinerary, transitLogs, expenses }, null, 2);
            },

            exportTripData: (tripId) => {
                const { trips, places, itinerary, transitLogs, expenses } = get();
                return JSON.stringify(
                    {
                        trips: trips.filter((t) => t.id === tripId),
                        places: places.filter((p) => p.tripId === tripId),
                        itinerary: itinerary.filter((i) => i.tripId === tripId),
                        transitLogs: transitLogs.filter((t) => t.tripId === tripId),
                        expenses: expenses.filter((e) => e.tripId === tripId),
                    },
                    null,
                    2
                );
            },

            importData: (json) => {
                try {
                    const data = JSON.parse(json);
                    set((s) => ({
                        trips: [...s.trips, ...(data.trips || [])],
                        places: [...s.places, ...(data.places || [])],
                        itinerary: [...s.itinerary, ...(data.itinerary || [])],
                        transitLogs: [...s.transitLogs, ...(data.transitLogs || [])],
                        expenses: [...s.expenses, ...(data.expenses || [])],
                    }));

                    // Firestore同期（バックグラウンド、失敗してもアプリに影響なし）
                    try {
                        if (db) {
                            const batch = writeBatch(db);
                            (data.trips || []).forEach((t: any) => batch.set(doc(db, 'trips', t.id), t, { merge: true }));
                            (data.places || []).forEach((p: any) => batch.set(doc(db, 'trips', p.tripId, 'places', p.id), p, { merge: true }));
                            (data.itinerary || []).forEach((i: any) => batch.set(doc(db, 'trips', i.tripId, 'itinerary', i.id), i, { merge: true }));
                            (data.transitLogs || []).forEach((l: any) => batch.set(doc(db, 'trips', l.tripId, 'transitLogs', l.id), l, { merge: true }));
                            (data.expenses || []).forEach((e: any) => batch.set(doc(db, 'trips', e.tripId, 'expenses', e.id), e, { merge: true }));
                            batch.commit().catch(() => { });
                        }
                    } catch (syncErr) {
                        // Firestore sync error - ignore
                    }
                } catch (e) {
                    console.error('Import failed:', e);
                }
            },
        }),
        {
            name: 'trip-architect-storage',
        }
    )
);
