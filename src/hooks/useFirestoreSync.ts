import { useEffect } from 'react';
import { collection, doc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';
import { useTripStore } from '../store';

// Firestoreから取得したTripデータにデフォルト値を補完
function sanitizeTrip(data: any, id: string) {
    return {
        id,
        title: data.title ?? '',
        startDate: data.startDate ?? '',
        endDate: data.endDate ?? '',
        budget: typeof data.budget === 'number' ? data.budget : Number(data.budget) || 0,
        members: Array.isArray(data.members) ? data.members : [],
        thumbnail: data.thumbnail ?? '',
        memo: data.memo ?? '',
        createdAt: data.createdAt ?? new Date().toISOString(),
    };
}

export function useFirestoreSync() {
    const activeTripId = useTripStore((s) => s.activeTripId);

    useEffect(() => {
        if (!activeTripId || !db) return;

        const unsubs: (() => void)[] = [];

        try {
            // ── アクティブなTripドキュメントの同期（プライバシー保護のため全体同期をやめ、開いている旅行のみ同期） ──
            unsubs.push(onSnapshot(doc(db, 'trips', activeTripId), (snapshot) => {
                try {
                    if (snapshot.exists()) {
                        const data = snapshot.data();
                        if (!data) return;

                        const sanitized = sanitizeTrip(data, activeTripId);
                        useTripStore.setState((s) => {
                            const trips = [...s.trips];
                            const idx = trips.findIndex(t => t.id === activeTripId);
                            if (idx >= 0) {
                                trips[idx] = { ...trips[idx], ...sanitized } as any;
                            } else {
                                trips.push(sanitized as any);
                            }
                            return { trips };
                        });
                    }
                } catch (e) {
                    // ignore
                }
            }, () => { }));

            // ── サブコレクション同期 ──
            const syncCollection = (
                collectionName: string,
                stateKey: 'places' | 'itinerary' | 'transitLogs' | 'expenses'
            ) => {
                unsubs.push(onSnapshot(
                    collection(db, 'trips', activeTripId, collectionName),
                    (snapshot) => {
                        try {
                            const remoteItems = snapshot.docs.map(d => ({ ...d.data(), id: d.id }));
                            useTripStore.setState((s) => {
                                const otherItems = (s[stateKey] as any[]).filter(
                                    (i: any) => i.tripId !== activeTripId
                                );
                                return { [stateKey]: [...otherItems, ...remoteItems] } as any;
                            });
                        } catch (e) {
                            // ignore
                        }
                    },
                    () => { }
                ));
            };

            syncCollection('places', 'places');
            syncCollection('itinerary', 'itinerary');
            syncCollection('transitLogs', 'transitLogs');
            syncCollection('expenses', 'expenses');

        } catch (e) {
            // Firestore connection failed - app continues offline
        }

        return () => {
            unsubs.forEach(fn => fn());
        };
    }, [activeTripId]);
}
