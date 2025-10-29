import "./App.css";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "./Home";
import NotFound from "./pages/NotFound.jsx";
import SignIn from "./components/SignIn.jsx";
import RequireAuth from "./components/RequireAuth.jsx";
import Profile from "./components/Profile.jsx";
import AuthCallback from "./components/AuthCallback.jsx";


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
                      <RequireAuth>
                          <Home />
                      </RequireAuth>
                  }
              />

              <Route
                  path="/profile"
                  element={
                      <RequireAuth>
                          <Profile />
                      </RequireAuth>
                  }
              />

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
