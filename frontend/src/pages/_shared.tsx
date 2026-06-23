import {
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Link } from "react-router-dom";
import { Badge } from "../components/ui/Badge";
import { Button } from "../components/ui/Button";
import { Card } from "../components/ui/Card";
import { PageHeader } from "../components/shared/PageHeader";
import { StatCard } from "../components/shared/StatCard";
export function FeaturePage({
  title,
  description,
  eyebrow,
  children,
  action,
}: {
  title: string;
  description: string;
  eyebrow?: string;
  children?: React.ReactNode;
  action?: React.ReactNode;
}) {
  return (
    <>
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        action={action}
      />
      {children}
    </>
  );
}
export function MiniChart() {
  return (
    <p>Weekly trend is not available. No estimated chart is shown.</p>
  );
}
export {
  ArrowUpRight,
  Check,
  ChevronRight,
  Clock3,
  MapPin,
  Plus,
  ShieldCheck,
  Sparkles,
  Badge,
  Button,
  Card,
  Link,
  StatCard,
};
