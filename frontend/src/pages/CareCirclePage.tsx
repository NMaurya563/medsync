import { useState } from "react";
import { Mail, Plus, ShieldCheck, UserRound, UsersRound } from "lucide-react";
import { FeaturePage, Button, Card } from "./_shared";
import { Modal } from "../components/ui/Modal";
import {
  useCareMembers,
  useInviteCareMember,
  useRemoveCareMember,
  useUpdateCareMember,
} from "../services/hooks";
import type { CareMember } from "../types";
export function CareCirclePage() {
  const members = useCareMembers();
  const invite = useInviteCareMember();
  const update = useUpdateCareMember();
  const remove = useRemoveCareMember();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [removeId, setRemoveId] = useState<string | null>(null);
  const submit = async () => {
    if (!name.trim() || !email.includes("@")) return;
    await invite.mutateAsync({
      id: `member-${Date.now()}`,
      name,
      relationship: "Invited caregiver",
      status: "pending",
      permissions: {
        medications: true,
        appointments: false,
        emergency: false,
        nutrition: false,
      },
    });
    setName("");
    setEmail("");
    setOpen(false);
  };
  const toggle = (member: CareMember, key: keyof CareMember["permissions"]) =>
    void update.mutate({
      ...member,
      permissions: { ...member.permissions, [key]: !member.permissions[key] },
    });
  return (
    <>
      <FeaturePage
        eyebrow="CARE CIRCLE"
        title="Care Circle demo"
        description="Test local contacts and permission controls. No real access is granted."
        action={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus size={17} /> Invite someone
          </Button>
        }
      />
      <Card className="invite-card">
        <div className="invite-icon">
          <Mail size={22} />
        </div>
        <div>
          <h2>Invite a caregiver</h2>
          <p>This adds a local demo contact. No invitation is sent.</p>
        </div>
        <Button type="button" variant="secondary" onClick={() => setOpen(true)}>
          Send invite
        </Button>
      </Card>
      <div className="two-column">
        <Card>
          <div className="section-heading">
            <div>
              <span className="eyebrow">CONNECTED</span>
              <h2>Your people</h2>
            </div>
            <UsersRound size={20} />
          </div>
          {members.data?.map((member) => (
            <div className="member-row" key={member.id}>
              <div className="avatar-small">
                <UserRound size={16} />
              </div>
              <div>
                <strong>{member.name}</strong>
                <small>
                  {member.relationship} ·{" "}
                  {member.status === "active"
                    ? "Active now"
                    : "Invitation pending"}
                </small>
              </div>
              <span className="online-dot" />
              <button
                type="button"
                className="icon-button"
                onClick={() => setRemoveId(member.id)}
                aria-label={`Remove ${member.name}`}
              >
                ×
              </button>
            </div>
          ))}
        </Card>
        <Card>
          <span className="eyebrow">PERMISSIONS</span>
          <h2>What they can see</h2>
          {(
            ["medications", "appointments", "emergency", "nutrition"] as const
          ).map((key) => {
            const member = members.data?.[0];
            return (
              <label className="toggle-row" key={key}>
                <span>
                  {key[0].toUpperCase() + key.slice(1)}
                  <small>Updates and shared details</small>
                </span>
                <input
                  type="checkbox"
                  checked={member?.permissions[key] ?? false}
                  onChange={() => member && toggle(member, key)}
                />
                <i />
              </label>
            );
          })}
        </Card>
      </div>
      <div className="privacy-note">
        <ShieldCheck size={18} />
        <span>
          <strong>Your trust is yours.</strong> You can change permissions or
          remove someone at any time.
        </span>
      </div>
      {open ? (
        <Modal title="Invite a caregiver" onClose={() => setOpen(false)}>
          <label>
            Name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="Their name"
              autoFocus
            />
          </label>
          <label>
            Email address
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="caregiver@example.com"
            />
          </label>
          <div className="modal-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setOpen(false)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void submit()}
              disabled={invite.isPending}
            >
              Send invitation
            </Button>
          </div>
        </Modal>
      ) : null}
      {removeId ? (
        <Modal
          title="Remove from Care Circle?"
          onClose={() => setRemoveId(null)}
        >
          <p>This person will no longer see shared updates.</p>
          <div className="modal-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setRemoveId(null)}
            >
              Keep member
            </Button>
            <Button
              type="button"
              variant="coral"
              onClick={() => {
                void remove.mutateAsync(removeId);
                setRemoveId(null);
              }}
            >
              Remove member
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
