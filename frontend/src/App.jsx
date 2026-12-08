import { lazy, Suspense } from 'react';
import { Routes, Route } from 'react-router-dom';
import NavBar from './components/NavBar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import LoginPage from './pages/LoginPage.jsx';
import BookParcelPage from './pages/BookParcelPage.jsx';
import MyParcelsPage from './pages/MyParcelsPage.jsx';

// Lazy-loaded: emitted as a separate chunk, downloaded only when /agent is opened
const AgentPanel = lazy(() => import('./pages/AgentPanel.jsx'));

export default function App() {
  return (
    <>
      <NavBar />
      <Routes>
        <Route path="/" element={<LoginPage />} />
        <Route path="/book" element={<ProtectedRoute role="customer" fallback="/agent"><BookParcelPage /></ProtectedRoute>} />
        <Route path="/my-parcels" element={<ProtectedRoute role="customer" fallback="/agent"><MyParcelsPage /></ProtectedRoute>} />
        <Route
          path="/agent"
          element={
            <ProtectedRoute role="agent">
              <Suspense fallback={<p className="loading" role="status">Loading agent tools…</p>}>
                <AgentPanel />
              </Suspense>
            </ProtectedRoute>
          }
        />
        <Route path="*" element={<main className="page"><p className="empty">Page not found.</p></main>} />
      </Routes>
    </>
  );
}
