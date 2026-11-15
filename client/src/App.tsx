import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './Home';
import NotFound from './pages/NotFound';
import SignIn from './components/SignIn';
import SignUp from './components/SignUp';
import Profile from './pages/Profile';
import Settings from './pages/Settings';
import FeedPage from './pages/FeedPage';
import MessagesPage from './pages/MessagesPage';
import ProtectedLayout from './components/ProtectedLayout';
import PostDetailPage from './pages/PostDetail';
import Subscribe from './pages/Subscribe';

export default function App() {
  return (
      <main className="min-h-screen bg-gradient-to-br from-royal-purple dark:from-royal-blue-dark via-royal-orange dark:via-royal-purple-dark to-royal-gold shadow-card dark:to-black">

        <BrowserRouter>
          <Routes>
            {/* Public */}
            <Route path="/" element={<Home />} />
            <Route path="/signin" element={<SignIn />} />
            <Route path="/signup" element={<SignUp />} />

            {/* Protected */}
            <Route path="/profile" element={<ProtectedLayout><Profile /></ProtectedLayout>} />
            <Route path="/settings" element={<ProtectedLayout><Settings /></ProtectedLayout>} />
            <Route path="/feed" element={<ProtectedLayout><FeedPage /></ProtectedLayout>} />
            <Route path="/messages" element={<ProtectedLayout><MessagesPage /></ProtectedLayout>} />
            <Route path="/subscribe" element={<ProtectedLayout><Subscribe /></ProtectedLayout>} />
            <Route path="/post/:id" element={<ProtectedLayout><PostDetailPage /></ProtectedLayout>} />

            {/* 404 */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </main>
  );
}