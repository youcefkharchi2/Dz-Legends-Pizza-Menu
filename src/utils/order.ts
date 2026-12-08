import type { CartItem, OrderMode } from "../types";
import { formatPrice } from "./format";

export interface OrderDetails {
  name: string;
  mode: OrderMode;
  /** Table number (sur place), phone (à emporter) or delivery address (livraison) */
  place: string;
  note: string;
}

export const ORDER_MODES: { id: OrderMode; label: string }[] = [
  { id: "sur-place", label: "Sur place" },
  { id: "emporter", label: "À emporter" },
  { id: "livraison", label: "Livraison" },
];

export function getOrderModeLabel(mode: OrderMode): string {
  return ORDER_MODES.find((m) => m.id === mode)?.label ?? mode;
}

export function buildOrderMessage(
  items: CartItem[],
  details: OrderDetails,
  opts: { storeName: string; currency?: string; deliveryFee?: number } = { storeName: 'DZ LEGENDS PIZZA' },
): string {
  const currency = opts.currency || 'DA';
  const itemsTotal = items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0);
  const deliveryFee = details.mode === 'livraison' ? Number(opts.deliveryFee || 0) : 0;
  const total = itemsTotal + deliveryFee;

  const lines = items.map((item) => {
    const size = item.size ? ` (${item.size})` : "";
    const subtotal = item.unitPrice * item.quantity;
    return `• ${item.quantity} x ${item.name}${size} — ${formatPrice(subtotal, currency)}`;
  });

  const placeLabel =
    details.mode === "sur-place"
      ? "Table"
      : details.mode === "livraison"
        ? "Adresse"
        : "Téléphone";

  const parts = [
    `🍕 *NOUVELLE COMMANDE — ${opts.storeName}*`,
    "",
    `*Client :* ${details.name.trim() || "Non renseigné"}`,
    `*Mode :* ${getOrderModeLabel(details.mode)}`,
    `*${placeLabel} :* ${details.place.trim() || "Non renseigné"}`,
    "",
    "*Articles :*",
    ...lines,
  ];

  if (deliveryFee > 0) {
    parts.push("", `*Frais de livraison :* ${formatPrice(deliveryFee, currency)}`);
  }

  parts.push("", `*TOTAL : ${formatPrice(total, currency)}*`);

  if (details.note.trim()) {
    parts.push("", `*Note :* ${details.note.trim()}`);
  }

  return parts.join("\n");
}

export function buildWhatsAppUrl(message: string, whatsappNumber: string): string {
  const number = String(whatsappNumber || '').replace(/\D/g, "");
  return `https://wa.me/${number}?text=${encodeURIComponent(message)}`;
}
