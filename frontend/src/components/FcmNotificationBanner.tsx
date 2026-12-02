import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../context/AuthContext';
import { Bell, X, ArrowRight } from 'lucide-react';
import {
  enablePushNotifications,
  ForegroundFcmMessage,
  isFcmClientConfigured,
  subscribeForegroundMessages,
  syncFcmToken,
} from '../services/fcm';

export const FcmNotificationBanner: React.FC = () => {
  const { user, isAuthenticated } = useAuth();
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const isAmharic = i18n.language === 'am';

  const [permission, setPermission] = useState<NotificationPermission | 'unsupported'>(() =>
    typeof Notification !== 'undefined' ? Notification.permission : 'unsupported'
  );
  const [dismissedPrompt, setDismissedPrompt] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('fcm_prompt_dismissed') === '1';
    } catch {
      return false;
    }
  });
  const [enabling, setEnabling] = useState(false);
  const [foregroundToast, setForegroundToast] = useState<ForegroundFcmMessage | null>(null);

  useEffect(() => {
    if (!isAuthenticated || !user || !isFcmClientConfigured()) return;

    let unsubscribe: (() => void) | undefined;
    let cancelled = false;

    const init = async () => {
      if (typeof Notification !== 'undefined') {
        setPermission(Notification.permission);
        if (Notification.permission === 'granted') {
          try {
            await syncFcmToken();
          } catch {
            // Ignore transient registration errors; user can retry from profile menu
          }
        }
      }

      const unsub = await subscribeForegroundMessages((msg) => {
        if (!cancelled) {
          setForegroundToast(msg);
        }
      });
      if (!cancelled) {
        unsubscribe = unsub;
      } else {
        unsub();
      }
    };

    void init();

    return () => {
      cancelled = true;
      if (unsubscribe) unsubscribe();
    };
  }, [isAuthenticated, user?.id]);

  const handleEnable = async () => {
    setEnabling(true);
    try {
      const result = await enablePushNotifications();
      if (result.status === 'granted') {
        setPermission('granted');
      } else if (result.status === 'denied') {
        setPermission('denied');
      }
    } finally {
      setEnabling(false);
    }
  };

  const handleDismissPrompt = () => {
    setDismissedPrompt(true);
    try {
      sessionStorage.setItem('fcm_prompt_dismissed', '1');
    } catch {
      // Ignore storage failures
    }
  };

  const showOptInPrompt =
    isAuthenticated &&
    isFcmClientConfigured() &&
    permission === 'default' &&
    !dismissedPrompt;

  return (
    <>
      {showOptInPrompt && (
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 pt-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 px-4 py-2.5 rounded-xl bg-white dark:bg-[#101726] border border-slate-200 dark:border-slate-800 shadow-sm text-xs">
            <div className="flex items-center gap-2.5 text-slate-700 dark:text-slate-200 font-['Noto_Sans_Ethiopic']">
              <Bell className="w-4 h-4 text-[#d4af37] shrink-0" />
              <span>
                {isAmharic
                  ? 'የፈተና እና የትምህርት ጽሑፍ ማሳወቂያዎች በቀጥታ እንዲደርስዎት ማሳወቂያዎችን ያብሩ።'
                  : 'Enable push notifications to receive next-week exam and new course material reminders.'}
              </span>
            </div>
            <div className="flex items-center gap-2 shrink-0 self-end sm:self-auto">
              <button
                type="button"
                onClick={handleEnable}
                disabled={enabling}
                className="px-3 py-1.5 rounded-lg bg-[#0f172a] hover:bg-slate-800 dark:bg-[#d4af37] dark:hover:bg-[#c49f2e] text-white dark:text-[#0f172a] font-semibold transition-colors disabled:opacity-60 font-['Noto_Sans_Ethiopic']"
              >
                {enabling ? (isAmharic ? 'በመክፈት ላይ...' : 'Enabling...') : isAmharic ? 'ማሳወቂያ አብራ' : 'Enable'}
              </button>
              <button
                type="button"
                onClick={handleDismissPrompt}
                aria-label="Dismiss notification prompt"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      )}

      {foregroundToast && (
        <div className="fixed bottom-4 right-4 z-50 max-w-sm w-[calc(100vw-2rem)] bg-white dark:bg-[#101726] border border-[#d4af37] rounded-xl shadow-xl p-4 text-slate-800 dark:text-slate-100">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-start gap-2.5 min-w-0">
              <Bell className="w-4 h-4 text-[#d4af37] shrink-0 mt-0.5" />
              <div className="min-w-0">
                <h4 className="text-xs sm:text-sm font-bold text-slate-900 dark:text-white font-['Noto_Sans_Ethiopic']">
                  {foregroundToast.title}
                </h4>
                {foregroundToast.body && (
                  <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 leading-relaxed font-['Noto_Sans_Ethiopic']">
                    {foregroundToast.body}
                  </p>
                )}
                {foregroundToast.url && (
                  <button
                    type="button"
                    onClick={() => {
                      const dest = foregroundToast.url || '/';
                      setForegroundToast(null);
                      navigate(dest);
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#b89326] dark:text-[#d4af37] hover:underline font-['Noto_Sans_Ethiopic']"
                  >
                    <span>{isAmharic ? 'ክፈት' : 'Open'}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
            <button
              type="button"
              onClick={() => setForegroundToast(null)}
              aria-label="Close notification"
              className="p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export default FcmNotificationBanner;
