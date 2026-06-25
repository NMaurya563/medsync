import { useEffect, useState } from "react";
import { CalendarDays, Check, ShieldCheck } from "lucide-react";
import { FeaturePage, Badge, Card, Button } from "./_shared";
import { Modal } from "../components/ui/Modal";
import { repository } from "../services/mockRepository";
import type { Vaccine } from "../types";
export function VaccinationPage() {
  const [vaccines, setVaccines] = useState<Vaccine[]>([]);
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [date, setDate] = useState("");
  useEffect(() => {
    void repository.vaccines.list().then(setVaccines);
  }, []);
  const complete = (id: string) => {
    const next = vaccines.map((vaccine) =>
      vaccine.id === id
        ? { ...vaccine, status: "completed" as const }
        : vaccine,
    );
    setVaccines(next);
    repository.vaccines.save(next);
  };
  const add = () => {
    if (!name.trim() || !date) return;
    const next = [
      ...vaccines,
      {
        id: `vac-${Date.now()}`,
        name,
        date,
        status: "upcoming" as const,
        notes: "Added to your schedule",
      },
    ];
    setVaccines(next);
    repository.vaccines.save(next);
    setName("");
    setDate("");
    setOpen(false);
  };
  return (
    <>
      <FeaturePage
        eyebrow="PREVENTIVE CARE"
        title="Vaccination schedule"
        description="A simple view of what is complete, due, and coming up."
        action={
          <Button
            type="button"
            variant="secondary"
            onClick={() => setOpen(true)}
          >
            <CalendarDays size={17} /> Add vaccine
          </Button>
        }
      />
      <Card className="vaccine-hero">
        <div className="vaccine-hero-icon">
          <ShieldCheck size={25} />
        </div>
        <div>
          <span className="eyebrow">NEXT UP</span>
          <h2>
            {vaccines.find((vaccine) => vaccine.status !== "completed")?.name ??
              "All caught up"}
          </h2>
          <p>Keep your preventive care record current.</p>
        </div>
        <Badge tone="amber">
          {vaccines.filter((vaccine) => vaccine.status !== "completed").length}{" "}
          remaining
        </Badge>
      </Card>
      <Card>
        <div className="section-heading">
          <div>
            <span className="eyebrow">YOUR RECORD</span>
            <h2>Vaccine timeline</h2>
          </div>
          <span className="muted">
            {
              vaccines.filter((vaccine) => vaccine.status === "completed")
                .length
            }{" "}
            complete
          </span>
        </div>
        <div className="vaccine-timeline">
          {vaccines.map((vaccine) => (
            <div
              className={
                vaccine.status === "completed"
                  ? "vaccine-event completed"
                  : "vaccine-event due"
              }
              key={vaccine.id}
            >
              <span>
                {vaccine.status === "completed" ? (
                  <Check size={15} />
                ) : (
                  <CalendarDays size={15} />
                )}
              </span>
              <div>
                <strong>{vaccine.name}</strong>
                <p>
                  {vaccine.date} · {vaccine.notes}
                </p>
              </div>
              {vaccine.status === "completed" ? (
                <Badge tone="sage">Complete</Badge>
              ) : (
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => complete(vaccine.id)}
                >
                  Mark complete
                </Button>
              )}
            </div>
          ))}
        </div>
      </Card>
      {open ? (
        <Modal title="Add vaccine" onClose={() => setOpen(false)}>
          <label>
            Vaccine name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Hepatitis B"
              autoFocus
            />
          </label>
          <label>
            Due date
            <input
              value={date}
              onChange={(event) => setDate(event.target.value)}
              placeholder="e.g. 18 October 2026"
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
            <Button type="button" onClick={add}>
              Add vaccine
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
