import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import NotFound from "./pages/NotFound.jsx";
import SignIn from "./components/SignIn.jsx";
import Profile from "./pages/Profile.jsx";
import Settings from "./pages/Settings.jsx";
import FeedPage from "./pages/FeedPage.jsx";
import MessagesPage from "./pages/MessagesPage.jsx";
import AuthCallback from "./components/AuthCallback.jsx";
import ProtectedLayout from "./components/ProtectedLayout.jsx";


function App() {
  return (
      <main>
        <BrowserRouter>
          <Routes>
              {/* Public routes */}
              <Route path="/signin" element={<SignIn />} />
              <Route path="/auth/callback" element={<AuthCallback />} />

              {/* Protected routes */}
              <Route
                  path="/"
                  element={
                      <ProtectedLayout>
                          <Home />
                      </ProtectedLayout>
                  }
              />

              <Route
                  path="/profile"
                  element={
                      <ProtectedLayout>
                          <Profile />
                      </ProtectedLayout>
                  }
              />
              <Route path="/settings" element={<ProtectedLayout><Settings /></ProtectedLayout>} />
              <Route path="/feed" element={<ProtectedLayout><FeedPage /></ProtectedLayout>} />
              <Route path="/messages" element={<ProtectedLayout><MessagesPage /></ProtectedLayout>} />

              {/* If OAuth success URL is a dedicated path (optional) */}
              {/* <Route path="/auth/success" element={<RequireAuth><Home /></RequireAuth>} /> */}

              {/* 404 route */}
              <Route path="/404" element={<NotFound />} />
              <Route path="*" element={<NotFound />} />


              {/*<Route path="/auth/failure" element={<NotFound />} />*/}
          </Routes>
        </BrowserRouter>
      </main>
  );
}

export default App;
