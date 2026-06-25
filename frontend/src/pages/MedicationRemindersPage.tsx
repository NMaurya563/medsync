import { useState } from "react";
import {
  Check,
  Clock3,
  MoreHorizontal,
  Pill,
  Plus,
  RotateCcw,
  X,
} from "lucide-react";
import { FeaturePage, Badge, Button, Card, StatCard } from "./_shared";
import { Modal } from "../components/ui/Modal";
import {
  useAddMedication,
  useEditMedication,
  useMedications,
  useRemoveMedication,
  useUpdateMedication,
} from "../services/hooks";
import type { Medication, ReminderStatus } from "../types";

export function MedicationRemindersPage() {
  const query = useMedications();
  const add = useAddMedication();
  const edit = useEditMedication();
  const update = useUpdateMedication();
  const remove = useRemoveMedication();
  const [modal, setModal] = useState<"add" | "edit" | "reason" | null>(null);
  const [selected, setSelected] = useState<Medication | null>(null);
  const [reason, setReason] = useState("Busy schedule");
  const [name, setName] = useState("");
  const [dose, setDose] = useState("");
  const [time, setTime] = useState("08:30");
  const items = query.data ?? [];
  const openEdit = (item: Medication) => {
    setSelected(item);
    setName(item.name);
    setDose(item.dose);
    setTime(item.time);
    setModal("edit");
  };
  const save = async () => {
    if (!name.trim() || !dose.trim()) return;
    const item: Medication = {
      id: selected?.id ?? `med-${Date.now()}`,
      name,
      dose,
      time,
      status: selected?.status ?? "upcoming",
      instruction: selected?.instruction ?? "With food",
    };
    if (selected) await edit.mutateAsync(item);
    else await add.mutateAsync(item);
    setModal(null);
    setSelected(null);
  };
  const setStatus = (item: Medication, status: ReminderStatus) => {
    if (status === "skipped") {
      setSelected(item);
      setModal("reason");
      return;
    }
    void update.mutateAsync({ id: item.id, status });
  };
  const statuses: ReminderStatus[] = [
    "taken",
    "skipped",
    "snoozed",
    "upcoming",
  ];
  return (
    <>
      <FeaturePage
        eyebrow="MEDICATIONS"
        title="Your medication plan"
        description="Keep every dose visible, with a little room for real life."
        action={
          <Button
            type="button"
            onClick={() => {
              setSelected(null);
              setName("");
              setDose("");
              setModal("add");
            }}
          >
            <Plus size={17} /> Add reminder
          </Button>
        }
      />
      <div className="stats-grid">
        <StatCard
          label="RECORDED STATUS"
          value={`${items.length ? Math.round((items.filter((item) => item.status === "taken").length / items.length) * 100) : 0}%`}
          detail="Taken entries as a share of current records"
          icon={<Check size={17} />}
        />
        <StatCard
          label="DOSES COMPLETED"
          value={`${items.filter((item) => item.status === "taken").length} / ${items.length}`}
          detail="Keep your rhythm going"
          icon={<Pill size={17} />}
        />
        <StatCard
          label="NEXT REMINDER"
          value={
            items.find((item) => item.status === "upcoming")?.time ?? "--:--"
          }
          detail={
            items.find((item) => item.status === "upcoming")?.name ??
            "All clear"
          }
          icon={<Clock3 size={17} />}
        />
      </div>
      <Card>
        <div className="section-heading">
          <div>
            <span className="eyebrow">TODAY</span>
            <h2>Medication reminders</h2>
          </div>
          <Button type="button" variant="secondary">
            <RotateCcw size={16} /> View history
          </Button>
        </div>
        {query.isLoading ? (
          <div className="loading-state">Loading medication plan...</div>
        ) : (
          <div className="med-list">
            {items.map((item) => (
              <div className="med-row" key={item.id}>
                <div
                  className={
                    item.status === "taken" ? "med-icon taken" : "med-icon"
                  }
                >
                  <Pill size={18} />
                </div>
                <div className="med-info">
                  <strong>
                    {item.name} <span>{item.dose}</span>
                  </strong>
                  <small>
                    {item.time} · {item.instruction}
                  </small>
                  <div className="med-actions">
                    {statuses.slice(0, 3).map((status) => (
                      <button
                        type="button"
                        key={status}
                        className={
                          item.status === status
                            ? "status-action active"
                            : "status-action"
                        }
                        onClick={() => setStatus(item, status)}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                </div>
                <Badge
                  tone={
                    item.status === "taken"
                      ? "sage"
                      : item.status === "upcoming"
                        ? "amber"
                        : "coral"
                  }
                >
                  {item.status}
                </Badge>
                <button
                  type="button"
                  className="icon-button"
                  onClick={() => openEdit(item)}
                  aria-label={`Edit ${item.name}`}
                >
                  <MoreHorizontal size={18} />
                </button>
              </div>
            ))}
          </div>
        )}
      </Card>
      <Card className="analytics-card">
        <div>
          <span className="eyebrow">ADHERENCE INSIGHT</span>
          <h2>History is not connected.</h2>
          <p>
            The status summary above reflects current local entries, not a historical adherence trend.
          </p>
        </div>
      </Card>
      {modal === "add" || modal === "edit" ? (
        <Modal
          title={
            modal === "add"
              ? "Add medication reminder"
              : "Edit medication reminder"
          }
          onClose={() => setModal(null)}
        >
          <label>
            Medicine name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Metformin"
              autoFocus
            />
          </label>
          <label>
            Dose
            <input
              value={dose}
              onChange={(event) => setDose(event.target.value)}
              placeholder="e.g. 500 mg"
            />
          </label>
          <label>
            Reminder time
            <input
              type="time"
              value={time}
              onChange={(event) => setTime(event.target.value)}
            />
          </label>
          <div className="modal-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={() => void save()}
              disabled={add.isPending}
            >
              Save reminder
            </Button>
          </div>
        </Modal>
      ) : null}
      {modal === "reason" && selected ? (
        <Modal title="Why was this dose missed?" onClose={() => setModal(null)}>
          <p>Select a reason so your adherence insights stay useful.</p>
          <select
            value={reason}
            onChange={(event) => setReason(event.target.value)}
          >
            <option>Busy schedule</option>
            <option>Feeling unwell</option>
            <option>Could not access medicine</option>
            <option>Other</option>
          </select>
          <div className="modal-actions">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setModal(null)}
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="coral"
              onClick={() => {
                void update.mutateAsync({ id: selected.id, status: "skipped" });
                setModal(null);
              }}
            >
              Save missed dose
            </Button>
          </div>
          <Button
            type="button"
            variant="ghost"
            onClick={() => {
              void remove.mutateAsync(selected.id);
              setModal(null);
            }}
          >
            <X size={15} /> Delete reminder
          </Button>
        </Modal>
      ) : null}
    </>
  );
}
