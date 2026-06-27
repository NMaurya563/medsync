import { useEffect, useState } from "react";
import {
  Download,
  Edit3,
  HeartPulse,
  LockKeyhole,
  QrCode,
  ShieldCheck,
} from "lucide-react";
import { FeaturePage, Badge, Button, Card } from "./_shared";
import { healthPassportService } from "../services/healthPassportService";
import type { HealthPassport } from "../types";
import { useAuth } from "../app/auth";
import { initials } from "../lib/utils";
export function HealthPassportPage() {
  const { user } = useAuth();
  const [passport, setPassport] = useState<HealthPassport | null>(null);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    void healthPassportService.get().then((stored) =>
      setPassport({ ...stored, name: user?.name ?? stored.name }),
    );
  }, [user?.name]);
  if (!passport)
    return <div className="loading-state">Loading your Health Passport...</div>;
  const save = () => {
    healthPassportService.save(passport);
    setEditing(false);
  };
  const share = () => {
    const next = {
      ...passport,
      temporaryShare: !passport.temporaryShare,
      shareExpiresAt: passport.temporaryShare ? undefined : "24 hours from now",
    };
    setPassport(next);
    healthPassportService.save(next);
  };
  const download = () => {
    const content = [`MedSync Emergency Profile`, `Name: ${passport.name}`, `Blood group: ${passport.bloodGroup}`, `Allergies: ${passport.allergies.join(", ") || "None recorded"}`, `Conditions: ${passport.conditions.join(", ") || "None recorded"}`, `Medicines: ${passport.medicines.join(", ") || "None recorded"}`, `Emergency contact: ${passport.emergencyContact} (${passport.emergencyPhone})`].join("\n");
    const url = URL.createObjectURL(new Blob([content], { type: "text/plain;charset=utf-8" })); const anchor = document.createElement("a"); anchor.href = url; anchor.download = "medsync-emergency-profile.txt"; anchor.click(); URL.revokeObjectURL(url);
  };
  return (
    <>
      <FeaturePage
        eyebrow="HEALTH PASSPORT"
        title="Health Passport"
        description="Edit a local emergency profile and download a text copy."
        action={
          <Button
            type="button"
            variant="secondary"
            onClick={() => (editing ? save() : setEditing(true))}
          >
            <Edit3 size={16} /> {editing ? "Save details" : "Edit details"}
          </Button>
        }
      />
      <div className="passport-layout">
        <Card className="passport-card">
          <div className="passport-top">
            <div className="passport-brand">
              <HeartPulse size={20} /> MedSync
            </div>
            <Badge tone="sage">
              <ShieldCheck size={13} /> Up to date
            </Badge>
          </div>
          <div className="passport-person">
            <div className="avatar-large">{initials(passport.name)}</div>
            <div>
              <span className="eyebrow">EMERGENCY PROFILE</span>
              {editing ? (
                <input
                  value={passport.name}
                  onChange={(event) =>
                    setPassport({ ...passport, name: event.target.value })
                  }
                />
              ) : (
                <h2>{passport.name}</h2>
              )}
              <p>Updated today</p>
            </div>
          </div>
          <div className="passport-details">
            <div>
              <span>Blood group</span>
              {editing ? (
                <input
                  value={passport.bloodGroup}
                  onChange={(event) =>
                    setPassport({ ...passport, bloodGroup: event.target.value })
                  }
                />
              ) : (
                <strong>{passport.bloodGroup}</strong>
              )}
            </div>
            <div>
              <span>Allergies</span>
              {editing ? (
                <input
                  value={passport.allergies.join(", ")}
                  onChange={(event) =>
                    setPassport({
                      ...passport,
                      allergies: event.target.value
                        .split(",")
                        .map((item) => item.trim())
                        .filter(Boolean),
                    })
                  }
                />
              ) : (
                <strong>{passport.allergies.join(", ")}</strong>
              )}
            </div>
            <div>
              <span>Conditions</span>
              {editing ? <input value={passport.conditions.join(", ")} onChange={(event) => setPassport({ ...passport, conditions: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} /> : <strong>{passport.conditions.join(", ")}</strong>}
            </div>
            <div>
              <span>Emergency contact</span>
              {editing ? (
                <input
                  value={passport.emergencyContact}
                  onChange={(event) =>
                    setPassport({
                      ...passport,
                      emergencyContact: event.target.value,
                    })
                  }
                />
              ) : (
                <strong>{passport.emergencyContact}</strong>
              )}
            </div>
          </div>
          <div className="passport-footer">
            <span>
              <LockKeyhole size={14} /> Only shared with your permission
            </span>
              <button type="button" className="text-button" onClick={download}>
              <Download size={15} /> Download
            </button>
          </div>
        </Card>
        <Card className="qr-card">
          <div className="qr-visual">
            <QrCode size={92} />
            <span>
              Placeholder only
              <br />
              not a scannable share
            </span>
          </div>
          <h3>
            {passport.temporaryShare
              ? "Sharing simulation enabled"
              : "Sharing simulation"}
          </h3>
          <p>
            {passport.temporaryShare
              ? "Demo toggle enabled. No public link exists."
              : "Sharing is simulated. No public access link is created."}
          </p>
          <Button type="button" className="full-button" onClick={share}>
            {passport.temporaryShare ? "Stop simulation" : "Test sharing toggle"}
          </Button>
        </Card>
      </div>
      <Card>
        <div className="section-heading">
          <div>
            <span className="eyebrow">MEDICATIONS</span>
            <h2>Current medicines</h2>
          </div>
        </div>
        <div className="passport-list">
          {passport.medicines.map((medicine) => (
            <span key={medicine}>
              {medicine}
              <small>Current medicine</small>
            </span>
          ))}
        </div>
        {editing ? <label>Medicines, comma separated<input value={passport.medicines.join(", ")} onChange={(event) => setPassport({ ...passport, medicines: event.target.value.split(",").map((item) => item.trim()).filter(Boolean) })} /></label> : null}
      </Card>
    </>
  );
}
