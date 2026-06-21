import { Bell, Menu, Search, Sun } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../app/auth";
import { useTheme } from "../../app/theme";
import { initials } from "../../lib/utils";

const notifications = [
  { title: "Medication reminder", detail: "Vitamin D3 is due at 13:00.", time: "Now" },
  { title: "Vaccine due soon", detail: "Influenza vaccine is due 24 September.", time: "1h ago" },
  { title: "Order update", detail: "Order MS-24091 is out for delivery.", time: "2h ago" },
  { title: "Care Circle update", detail: "Priya viewed your medication update.", time: "Yesterday" },
];

export function Topbar({ onMenu }: { onMenu: () => void }) {
  const { theme, cycleTheme } = useTheme();
  const { user } = useAuth();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const closeOnOutsideClick = (event: MouseEvent) => {
      if (ref.current && !ref.current.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  return (
    <header className="topbar">
      <button type="button" className="mobile-menu" onClick={onMenu} aria-label="Open menu">
        <Menu size={22} />
      </button>
      <div className="search">
        <Search size={17} />
        <input placeholder="Search your health space" aria-label="Search" />
      </div>
      <div className="top-actions">
        <button type="button" className="icon-button" aria-label={`Theme: ${theme}. Switch theme`} title={`Theme: ${theme}`} onClick={cycleTheme}>
          <Sun size={18} />
        </button>
        <div className="notification-wrap" ref={ref}>
          <button type="button" className="icon-button notification" aria-label="Open notifications" aria-expanded={open} aria-controls="notification-panel" onClick={() => setOpen((current) => !current)}>
            <Bell size={18} />
            <i />
          </button>
          {open ? (
            <div id="notification-panel" className="notification-panel" role="dialog" aria-label="Notifications">
              <div className="notification-panel-head">
                <strong>Notifications</strong>
                <button type="button" onClick={() => setOpen(false)} aria-label="Close notifications">×</button>
              </div>
              {notifications.map((notification) => (
                <div className="notification-item" key={notification.title}>
                  <span className="notification-dot" />
                  <div>
                    <strong>{notification.title}</strong>
                    <p>{notification.detail}</p>
                    <small>{notification.time}</small>
                  </div>
                </div>
              ))}
            </div>
          ) : null}
        </div>
        <Link className="profile-chip" to="/settings" aria-label="Open profile settings">
          <span>{initials(user?.name)}</span>
          <strong>{user?.name ?? "Profile"}</strong>
        </Link>
      </div>
    </header>
  );
}
