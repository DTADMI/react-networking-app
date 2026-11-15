import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { ThemeProvider } from "@/components/theme-provider";
import { GoogleOAuthProvider } from '@react-oauth/google';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import './global.css';
import './i18n'; // initialize i18n;
import App from './App';
import {TooltipProvider} from "@/components/ui/tooltip";
import { FlagsProvider } from '@/lib/flags';

const rootElement = document.getElementById('root');

if (!rootElement) {
  throw new Error('Failed to find the root element');
}

const queryClient = new QueryClient();

createRoot(rootElement).render(
  <StrictMode>
      <ThemeProvider defaultTheme="dark" storageKey="linknet-theme">
          <TooltipProvider>
              <GoogleOAuthProvider clientId={import.meta.env.VITE_GOOGLE_CLIENT_ID}>
                  <QueryClientProvider client={queryClient}>
                    <FlagsProvider>
                      <App />
                    </FlagsProvider>
                  </QueryClientProvider>
              </GoogleOAuthProvider>
          </TooltipProvider>
      </ThemeProvider>
  </StrictMode>,
);
