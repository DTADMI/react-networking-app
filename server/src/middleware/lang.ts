import type { Request, Response, NextFunction } from 'express';

const supported = ['en', 'fr'];

type ReqWithCookies = Request & { cookies?: Record<string, string> };

function pickLanguage(req: ReqWithCookies): string {
  // Priority: cookie `lang`, then Accept-Language header, else 'en';
  const cookie = req.cookies?.lang;
  if (cookie && supported.includes(cookie)) return cookie;
  const header = req.headers['accept-language'];
  if (typeof header === 'string') {
    // Very small parser: split by comma and take first tag; normalize to base language;
    const first = header.split(',')[0]?.trim() || '';
    const base = first.split('-')[0]?.toLowerCase();
    if (base && supported.includes(base)) return base;
  }
  return 'en';
}

export function languageHeader() {
  return (req: Request, res: Response, next: NextFunction) => {
    const lang = pickLanguage(req);
    res.setHeader('Content-Language', lang);
    res.setHeader('Vary', ['Accept-Language']);
    next();
  };
}
