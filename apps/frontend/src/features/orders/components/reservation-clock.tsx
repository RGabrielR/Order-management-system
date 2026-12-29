import { Timer } from "lucide-react";

export const isOverdue = (until: string | undefined, now: number) => Boolean(until) && Date.parse(until!) <= now;

export function ReservationClock({ until, now }: { until?: string; now: number }) {
  if (!until) return null;
  const left = Math.max(0, Math.ceil((Date.parse(until) - now) / 1000));
  return (
    <span className={`clock ${left < 180 ? "soon" : ""}`}>
      <Timer aria-hidden="true" />
      {left ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Vencida"}
    </span>
  );
}
