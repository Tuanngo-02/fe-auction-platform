import { useEffect, useRef, useState } from 'react';

import { env } from '@/config/env';

const SCRIPT_SRC = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let scriptPromise = null;

const loadTurnstile = () => {
  if (window.turnstile) return Promise.resolve(window.turnstile);
  if (!scriptPromise) {
    scriptPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      script.src = SCRIPT_SRC;
      script.async = true;
      script.onload = () => resolve(window.turnstile);
      script.onerror = () => {
        scriptPromise = null;
        script.remove();
        reject(new Error('Không tải được Cloudflare Turnstile'));
      };
      document.head.appendChild(script);
    });
  }
  return scriptPromise;
};

/** Widget Cloudflare Turnstile (chế độ Managed: đa số người dùng không phải bấm gì). */
export const CaptchaWidget = ({ onToken }) => {
  const containerRef = useRef(null);
  const onTokenRef = useRef(onToken);
  const [loadFailed, setLoadFailed] = useState(false);

  useEffect(() => {
    onTokenRef.current = onToken;
  });

  useEffect(() => {
    let widgetId;
    let cancelled = false;
    loadTurnstile()
      .then((turnstile) => {
        if (cancelled || !containerRef.current) return;
        widgetId = turnstile.render(containerRef.current, {
          sitekey: env.TURNSTILE_SITE_KEY,
          language: 'vi',
          callback: (token) => onTokenRef.current?.(token),
          'expired-callback': () => onTokenRef.current?.(null),
          'error-callback': () => onTokenRef.current?.(null),
        });
      })
      .catch(() => {
        if (!cancelled) setLoadFailed(true);
      });
    return () => {
      cancelled = true;
      if (widgetId !== undefined) window.turnstile?.remove(widgetId);
    };
  }, []);

  return (
    <div className="min-h-[65px]">
      <div ref={containerRef} data-testid="captcha-widget" />
      {loadFailed && (
        <p role="alert" className="text-xs font-medium text-[#ba1a1a]">
          Không tải được bước xác minh chống robot. Vui lòng kiểm tra mạng rồi tải lại trang.
        </p>
      )}
    </div>
  );
};
