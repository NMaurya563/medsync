import { useState } from "react";
import { Bell, LockKeyhole, Moon, ShieldCheck, UserRound } from "lucide-react";
import { FeaturePage, Button, Card } from "./_shared";
import { useAuth } from "../app/auth";
import type { NotificationPreferences, Theme } from "../types";
import { useTheme } from "../app/theme";
const defaultNotifications: NotificationPreferences = {
  medication: true,
  careCircle: true,
  orders: true,
};
export function SettingsPage() {
  const { user } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [phone, setPhone] = useState(user?.phone ?? "");
  const [notifications, setNotifications] = useState<NotificationPreferences>(
    () => {
      const raw = localStorage.getItem("medsync:notifications");
      return raw
        ? (JSON.parse(raw) as NotificationPreferences)
        : defaultNotifications;
    },
  );
  const { theme, setTheme } = useTheme();
  const [saved, setSaved] = useState(false);
  const save = () => {
    localStorage.setItem("medsync:profile", JSON.stringify({ name, phone }));
    localStorage.setItem(
      "medsync:notifications",
      JSON.stringify(notifications),
    );
    setSaved(true);
    window.setTimeout(() => setSaved(false), 1800);
  };
  const setNotification = (key: keyof NotificationPreferences) =>
    setNotifications((current) => ({ ...current, [key]: !current[key] }));
  return (
    <>
      <FeaturePage
        eyebrow="SETTINGS"
        title="Settings"
        description="Manage your profile, preferences, and privacy in one place."
        action={
          <Button type="button" onClick={save}>
            {saved ? "Saved" : "Save changes"}
          </Button>
        }
      />
      <div className="settings-layout">
        <Card>
          <div className="settings-section">
            <div className="settings-icon">
              <UserRound size={18} />
            </div>
            <div>
              <h3>Profile</h3>
              <p>How your name and details appear across MedSync.</p>
            </div>
          </div>
          <label>
            Full name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
            />
          </label>
          <label>
            Phone number
            <input
              value={phone}
              onChange={(event) => setPhone(event.target.value)}
            />
          </label>
        </Card>
        <Card>
          <div className="settings-section">
            <div className="settings-icon">
              <Bell size={18} />
            </div>
            <div>
              <h3>Notifications</h3>
              <p>Choose when MedSync reaches out.</p>
            </div>
          </div>
          {(
            [
              [
                "medication",
                "Medication reminders",
                "Keep your routine on track",
              ],
              ["careCircle", "Care Circle updates", "Stay in the loop"],
              ["orders", "Order updates", "Know where your delivery is"],
            ] as const
          ).map(([key, label, detail]) => (
            <label className="toggle-row" key={key}>
              <span>
                {label}
                <small>{detail}</small>
              </span>
              <input
                type="checkbox"
                checked={notifications[key]}
                onChange={() => setNotification(key)}
              />
              <i />
            </label>
          ))}
        </Card>
        <Card>
          <div className="settings-section">
            <div className="settings-icon">
              <Moon size={18} />
            </div>
            <div>
              <h3>Appearance</h3>
              <p>Choose how your health space feels.</p>
            </div>
          </div>
          <div className="theme-switch">
            {(["light", "dark", "system"] as Theme[]).map((item) => (
              <button
                type="button"
                className={theme === item ? "selected" : ""}
                key={item}
                onClick={() => setTheme(item)}
              >
                {item[0].toUpperCase() + item.slice(1)}
              </button>
            ))}
          </div>
        </Card>
        <Card>
          <div className="settings-section">
            <div className="settings-icon">
              <LockKeyhole size={18} />
            </div>
            <div>
              <h3>Privacy & security</h3>
              <p>Your health data stays yours.</p>
            </div>
          </div>
          <div className="privacy-line">
            <ShieldCheck size={17} />
            <span>Local demo preferences</span>
            <strong>Protected</strong>
          </div>
          <div className="privacy-line">
            <span>Profile visibility</span>
            <select defaultValue="private">
              <option value="private">Private</option>
              <option value="circle">Care Circle</option>
            </select>
          </div>
        </Card>
      </div>
    </>
  );
}
