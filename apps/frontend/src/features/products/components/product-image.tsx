import { Package } from "lucide-react";

/** Photos live in public/products, named by SKU. Products without one show an icon. */
const WITH_PHOTO = new Set([
  "AUD-001", "NBK-014", "TEC-087", "REL-040", "MOC-018", "ZAP-042",
  "BIC-028", "LAM-011", "SIL-203", "BAN-065", "TAZ-330", "PLA-009",
]);

export function ProductImage({ sku, className = "" }: { sku?: string; className?: string }) {
  if (sku && WITH_PHOTO.has(sku)) {
    return <img className={`photo ${className}`} src={`/products/${sku}.webp`} alt="" width={560} height={560} />;
  }
  return (
    <span className={`photo photo-empty ${className}`} aria-hidden="true">
      <Package />
    </span>
  );
}
