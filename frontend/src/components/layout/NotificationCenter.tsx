import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Bell, Calendar, CheckCheck, FileCheck, Info, Sparkles } from "lucide-react";
import api from "../../lib/api";
import { formatRelativeDate } from "../../lib/format";
import { useAuthStore } from "../../store/authStore";
import type { NotificationItem } from "../../types";

export function NotificationCenter() {
  const navigate = useNavigate();
  const { user } = useAuthStore();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<NotificationItem[]>([]);

  const loadNotifications = async () => {
    if (!user) return;
    try {
      const { data } = await api.get("/notifications/");
      setItems(data);
    } catch {
      // ignore if offline
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [user?.id]);

  const unreadCount = items.filter((n) => !n.is_read).length;

  const markRead = async (item: NotificationItem) => {
    try {
      if (!item.is_read) {
        await api.patch(`/notifications/${item.id}/read/`);
        setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, is_read: true } : n)));
      }
      setOpen(false);
      if (item.link) navigate(item.link);
    } catch {
      // ignore
    }
  };

  const markAllRead = async () => {
    try {
      await api.post("/notifications/read-all/");
      setItems((prev) => prev.map((n) => ({ ...n, is_read: true })));
    } catch {
      // ignore
    }
  };

  if (!user) return null;

  return (
    <div className="relative">
      <button
        onClick={() => {
          setOpen(!open);
          if (!open) loadNotifications();
        }}
        className="relative p-2 rounded-xl border border-hf-border bg-hf-surface hover:bg-hf-surfaceAlt text-hf-text transition-colors"
        aria-label="Notifications"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full hf-gradient-bg text-[10px] font-bold text-white flex items-center justify-center">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <>
            <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
            <motion.div
              initial={{ opacity: 0, y: 8, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              className="hf-card absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl shadow-2xl z-50 overflow-hidden"
            >
              <div className="px-4 py-3 border-b border-hf-border flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-hf-text">Notifications</h3>
                  <p className="text-[11px] text-hf-muted">{unreadCount} unread updates</p>
                </div>
                {unreadCount > 0 && (
                  <button
                    onClick={markAllRead}
                    className="flex items-center gap-1 text-xs font-semibold text-hf-accent hover:underline"
                  >
                    <CheckCheck className="w-3.5 h-3.5" />
                    Mark all read
                  </button>
                )}
              </div>
              <div className="max-h-80 overflow-y-auto divide-y divide-hf-border">
                {items.length === 0 ? (
                  <div className="p-6 text-center text-xs text-hf-muted">
                    You are all caught up! No notifications yet.
                  </div>
                ) : (
                  items.map((item) => {
                    const Icon =
                      item.category === "interview"
                        ? Calendar
                        : item.category === "application"
                          ? FileCheck
                          : item.category === "job"
                            ? Sparkles
                            : Info;
                    return (
                      <button
                        key={item.id}
                        onClick={() => markRead(item)}
                        className={`w-full text-left p-3.5 flex items-start gap-3 hover:bg-hf-surfaceAlt/60 transition-colors ${
                          !item.is_read ? "bg-hf-accentSoft/40" : ""
                        }`}
                      >
                        <div className="w-8 h-8 rounded-xl bg-hf-accentSoft text-hf-accent flex items-center justify-center shrink-0 mt-0.5">
                          <Icon className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center justify-between gap-2">
                            <p className="text-xs font-bold text-hf-text truncate">{item.title}</p>
                            {!item.is_read && (
                              <span className="w-2 h-2 rounded-full bg-hf-accent shrink-0" />
                            )}
                          </div>
                          <p className="text-xs text-hf-muted mt-0.5 line-clamp-2">{item.message}</p>
                          <p className="text-[10px] text-hf-muted mt-1">
                            {formatRelativeDate(item.created_at)}
                          </p>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}
