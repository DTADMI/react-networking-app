import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from "@/components/theme-provider"
import { GoogleOAuthProvider } from '@react-oauth/google';
import './global.css';
import App from './App';
import {TooltipProvider} from "@/components/ui/tooltip";

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}

createRoot(rootElement).render(
  <StrictMode>
      <ThemeProvider defaultTheme="dark" storageKey="linknet-theme">
          <TooltipProvider>
              <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                  <App />
              </GoogleOAuthProvider>
          </TooltipProvider>
      </ThemeProvider>
  </StrictMode>,
)
