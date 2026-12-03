import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { ToastContainer } from './components/ToastContainer';
import { ToastProvider } from './context/ToastContext';
import { useTheme } from './hooks/useTheme';
import { DashboardPage } from './pages/DashboardPage';

export default function App() {
  const { isDark, toggleTheme } = useTheme();

  return (
    <ToastProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/"
            element={<DashboardPage isDark={isDark} onToggleTheme={toggleTheme} />}
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
        <ToastContainer />
      </BrowserRouter>
    </ToastProvider>
  );
}
