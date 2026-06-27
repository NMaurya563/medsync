import { useState } from "react";
import { Apple, ChevronRight, Flame, Plus, Salad } from "lucide-react";
import {
  FeaturePage,
  Badge,
  Button,
  Card,
  MiniChart,
  StatCard,
} from "./_shared";
import { Modal } from "../components/ui/Modal";
import { useAddMeal, useMeals } from "../services/hooks";
import type { Meal } from "../types";
export function NutritionPage() {
  const meals = useMeals();
  const add = useAddMeal();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [mealType, setMealType] = useState<Meal["mealType"]>("Breakfast");
  const [calories, setCalories] = useState("");
  const data = meals.data ?? [];
  const localDate = new Date();
  const dateKey = `${localDate.getFullYear()}-${String(localDate.getMonth() + 1).padStart(2, "0")}-${String(localDate.getDate()).padStart(2, "0")}`;
  const [macros, setMacros] = useState({ protein: "0", carbs: "0", fat: "0" });
  const today = data.filter((item) => item.date === dateKey);
  const total = today.reduce((sum, item) => sum + item.calories, 0);
  const protein = today.reduce((sum, item) => sum + item.protein, 0);
  const save = async () => {
    const value = Number(calories);
    if (!name.trim() || !Number.isFinite(value) || value <= 0) return;
    if (Object.values(macros).some(item => !Number.isFinite(Number(item)) || Number(item) < 0)) return;
    await add.mutateAsync({
      id: `meal-${Date.now()}`,
      name,
      mealType,
      calories: value,
      protein: Number(macros.protein),
      carbs: Number(macros.carbs),
      fat: Number(macros.fat),
      date: dateKey,
    });
    setName("");
    setCalories("");
    setOpen(false);
  };
  return (
    <>
      <FeaturePage
        eyebrow="NUTRITION"
        title="Nutrition log"
        description="Record meal values from a label or another source you trust."
        action={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus size={17} /> Log a meal
          </Button>
        }
      />
      <div className="stats-grid">
        <StatCard
          label="CALORIES TODAY"
          value={`${total.toLocaleString()} kcal`}
          detail="Total from today's local entries"
          icon={<Flame size={17} />}
        />
        <StatCard
          label="PROTEIN"
          value={`${protein} g`}
          detail="Derived from logged meals"
          icon={<Salad size={17} />}
        />
        <StatCard
          label="WATER"
          value="Not recorded"
          detail="Water tracking is not connected"
          icon={<Apple size={17} />}
        />
      </div>
      <div className="two-column">
        <Card>
          <div className="section-heading">
            <div>
              <span className="eyebrow">TODAY</span>
              <h2>Meal log</h2>
            </div>
            <button
              type="button"
              className="text-button"
              onClick={() => setOpen(true)}
            >
              Add meal <ChevronRight size={15} />
            </button>
          </div>
          {today.map((item) => (
            <div className="meal-row" key={item.id}>
              <div className="meal-icon">
                <Apple size={18} />
              </div>
              <div>
                <span className="eyebrow">{item.mealType}</span>
                <strong>{item.name}</strong>
              </div>
              <Badge tone="sage">{item.calories} kcal</Badge>
            </div>
          ))}
          {!today.length ? (
            <div className="empty-state">No meals logged today yet.</div>
          ) : null}
        </Card>
        <Card>
          <div className="section-heading">
            <div>
              <span className="eyebrow">LAST 7 DAYS</span>
              <h2>Calorie rhythm</h2>
            </div>
          </div>
          <MiniChart />
          <div className="chart-labels">
            <span>Mon</span>
            <span>Tue</span>
            <span>Wed</span>
            <span>Thu</span>
            <span>Fri</span>
            <span>Sat</span>
            <span>Sun</span>
          </div>
          <p className="insight">
            No nutritional assessment or trend is calculated in this view.
          </p>
        </Card>
      </div>
      {open ? (
        <Modal title="Log a meal" onClose={() => setOpen(false)}>
          <label>
            Meal name
            <input
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="e.g. Vegetable poha"
              autoFocus
            />
          </label>
          <label>
            Meal type
            <select
              value={mealType}
              onChange={(event) =>
                setMealType(event.target.value as Meal["mealType"])
              }
            >
              <option>Breakfast</option>
              <option>Lunch</option>
              <option>Dinner</option>
              <option>Snack</option>
            </select>
          </label>
          <label>
            Calories
            <input
              type="number"
              min="1"
              value={calories}
              onChange={(event) => setCalories(event.target.value)}
              placeholder="e.g. 420"
            />
          </label>
          {(["protein", "carbs", "fat"] as const).map(field => <label key={field}>{field} (g, enter 0 if not recorded)<input type="number" min="0" value={macros[field]} onChange={event => setMacros({...macros, [field]: event.target.value})}/></label>)}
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
              onClick={() => void save()}
              disabled={add.isPending}
            >
              Save meal
            </Button>
          </div>
        </Modal>
      ) : null}
    </>
  );
}
