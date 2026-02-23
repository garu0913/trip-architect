import { useState } from 'react';
import { Outlet } from 'react-router-dom';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { useFirestoreSync } from '../hooks/useFirestoreSync';

export function Layout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    useFirestoreSync();

    return (
        <div className="min-h-screen bg-base">
            <Header
                sidebarOpen={sidebarOpen}
                onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
            />

            <div className="flex pt-16">
                <Sidebar
                    open={sidebarOpen}
                    onClose={() => setSidebarOpen(false)}
                />

                <main className="flex-1 min-h-[calc(100vh-4rem)] lg:ml-60">
                    <div className="max-w-6xl mx-auto px-6 sm:px-10 py-10 sm:py-14">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
}
