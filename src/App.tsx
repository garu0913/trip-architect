import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { HomePage } from './pages/HomePage';
import { DashboardPage } from './pages/DashboardPage';
import { PlacesPage } from './pages/PlacesPage';
import { ItineraryPage } from './pages/ItineraryPage';
import { TransitPage } from './pages/TransitPage';
import { FinancePage } from './pages/FinancePage';
import { SharePage } from './pages/SharePage';
import { BokiApp } from './boki/BokiApp';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/places" element={<PlacesPage />} />
          <Route path="/itinerary" element={<ItineraryPage />} />
          <Route path="/transit" element={<TransitPage />} />
          <Route path="/finance" element={<FinancePage />} />
          <Route path="/share/:tripId" element={<SharePage />} />
        </Route>
        <Route path="/boki/*" element={<BokiApp />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
