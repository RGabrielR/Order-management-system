import type { StockLevel } from "@/src/features/products/hooks";

const LABELS: Record<StockLevel, string> = { ok: "En stock", low: "Stock bajo", out: "Sin stock" };

export function StockBadge({ level }: { level: StockLevel }) {
  return <span className={`badge ${level}`}>{LABELS[level]}</span>;
}

/** One bar for every unit in the warehouse: free to sell, then held by an order. */
export function StockBar({ available, reserved }: { available: number; reserved: number }) {
  const total = available + reserved;
  return (
    <div className="stock-bar" role="img" aria-label={`${available} disponibles y ${reserved} reservadas`}>
      <span className="free" style={{ flexGrow: total ? available : 0 }} />
      <span className="held" style={{ flexGrow: total ? reserved : 0 }} />
    </div>
  );
}
