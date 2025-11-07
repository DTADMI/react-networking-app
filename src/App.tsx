import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './Home';
import NotFound from './pages/NotFound';
import SignIn from './components/SignIn';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import FeedPage from './pages/FeedPage';
import MessagesPage from './pages/MessagesPage';
import ProtectedLayout from './components/ProtectedLayout';

export default function App() {
  return (
      <main className="min-h-screen bg-gradient-to-br from-royal-purple dark:from-royal-blue-dark via-royal-orange dark:via-royal-purple-dark to-royal-gold shadow-card dark:to-black">

        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Home />} />
            <Route path="/signin" element={<SignIn />} />

            {/* Protected */}
            <Route path="/profile" element={<ProtectedLayout><Profile /></ProtectedLayout>} />
            <Route path="/settings" element={<ProtectedLayout><Settings /></ProtectedLayout>} />
            <Route path="/feed" element={<ProtectedLayout><FeedPage /></ProtectedLayout>} />
            <Route path="/messages" element={<ProtectedLayout><MessagesPage /></ProtectedLayout>} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </main>
  );
}