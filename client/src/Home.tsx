import { useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import FeedPage from './pages/FeedPage';
import {LinkNetLogo2} from "@/components/linknet-logo_2";
import {Button} from "@/components/ui/button";
import { useApiQuery } from '@/lib/query';
import { useTranslation } from 'react-i18next';

export default function Home() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const { data: me, status } = useApiQuery<any>(['me'], '/auth/me', {
    retry: false,
    staleTime: 60_000,
  });

  const isAuthed = status === 'success';

  return (
    <>
      <Navbar isAuthed={isAuthed} />
      {isAuthed ? (
        <FeedPage />
      ) : (
          <main className="flex items-center justify-center p-6" >
            <div className="max-w-2xl w-full text-center space-y-8">
              <div className="space-y-4">
                <div className="flex justify-center">
                  <LinkNetLogo2 size="xl" />
                </div>
                <h1 className="text-5xl font-bold bg-gradient-to-r from-royal-auburn via-royal-purple to-royal-blue dark:from-royal-orange dark:via-royal-auburn dark:to-yellow-light bg-clip-text text-transparent">
                  {t('home.title')}
                </h1>
                <p className="text-xl text-royal-blue-dark/70 dark:text-white/70 text-muted-foreground leading-relaxed">
                  {t('home.subtitle')}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <Button
                    asChild
                    size="lg"
                    className="bg-gradient-to-r from-royal-auburn to-royal-purple hover:from-royal-auburn-dark hover:to-royal-purple-dark text-white shadow-lg shadow-royal-purple/30"
                >
                  <a href="/signin">{t('home.signin')}</a>
                </Button>
                <Button
                    asChild
                    size="lg"
                    variant="outline"
                    className="border-royal-blue text-royal-blue hover:bg-royal-purple hover:text-white bg-transparent dark:border-royal-orange dark:text-royal-orange dark:hover:bg-royal-auburn dark:hover:text-white bg-transparent"
                >
                  <a href="/signup">{t('home.createAccount')}</a>
                </Button>
              </div>
            </div>
          </main>
      )}
    </>
  );
}