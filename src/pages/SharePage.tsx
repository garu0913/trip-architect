import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { useTripStore } from '../store';
import { Compass } from 'lucide-react';

export function SharePage() {
    const { tripId } = useParams();
    const navigate = useNavigate();
    const { setActiveTrip } = useTripStore();
    const [error, setError] = useState('');

    useEffect(() => {
        const loadSharedTrip = async () => {
            if (!tripId || !db) {
                navigate('/');
                return;
            }

            try {
                // Check if trip exists globally in Firestore
                const tripDoc = await getDoc(doc(db, 'trips', tripId));

                if (tripDoc.exists()) {
                    // Activate it locally. The `useFirestoreSync` hook in Layout will then 
                    // fetch all related subcollections (places, itinerary, etc.) and save them locally real-time.

                    // We also need to add the trip to local state if it's not there,
                    // so we do a quick update before navigating.
                    const tripData = tripDoc.data() as any;
                    useTripStore.setState((s) => {
                        const exists = s.trips.some(t => t.id === tripId);
                        if (!exists) {
                            return { trips: [...s.trips, { ...tripData, id: tripId }] };
                        }
                        return {};
                    });

                    setActiveTrip(tripId);

                    // Small delay to ensure state propagates before routing to dashboard
                    setTimeout(() => {
                        navigate('/dashboard');
                    }, 500);
                } else {
                    setError('共有された旅行プランが見つかりませんでした。URLが正しいか確認してください。');
                }
            } catch (err) {
                console.error('Error fetching shared trip:', err);
                setError('旅行プランの読み込み中にエラーが発生しました。');
            }
        };

        loadSharedTrip();
    }, [tripId, navigate, setActiveTrip]);

    return (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-center animate-pulse-slow">
            <Compass size={40} className="text-accent mb-4 animate-spin-slow" strokeWidth={1.5} />
            <h2 className="font-display text-lg text-text mb-2">共有プランを読み込み中...</h2>
            {error && (
                <div className="mt-4 p-4 bg-warm-alert/10 border border-warm-alert/20 max-w-sm rounded">
                    <p className="text-sm text-warm-alert">{error}</p>
                    <button onClick={() => navigate('/')} className="mt-4 btn-ghost w-full justify-center text-warm-alert border-warm-alert/30">
                        トップへ戻る
                    </button>
                </div>
            )}
        </div>
    );
}
