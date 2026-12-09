export interface CartLine {
  productId: string;
  name: string;
  colourway: string;
  pattern: string;
  length: string;
  quantity: number;
  unitPrice: number;
  image: string;
}

const KEY = "kk_cart";

export function loadCart(): CartLine[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as CartLine[]) : [];
  } catch {
    return [];
  }
}

export function saveCart(lines: CartLine[]): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(lines));
    window.dispatchEvent(new Event("kk-cart-changed"));
  } catch {
    // storage unavailable — cart stays in memory for this session only
  }
}

export function addToCart(line: CartLine): CartLine[] {
  const cart = loadCart();
  const key = `${line.productId}|${line.colourway}|${line.pattern}|${line.length}`;
  const idx = cart.findIndex(
    (l) => `${l.productId}|${l.colourway}|${l.pattern}|${l.length}` === key,
  );
  if (idx >= 0) cart[idx].quantity += line.quantity;
  else cart.push(line);
  saveCart(cart);
  return cart;
}

export function cartCount(lines: CartLine[]): number {
  return lines.reduce((s, l) => s + l.quantity, 0);
}

export function cartSubtotal(lines: CartLine[]): number {
  return lines.reduce((s, l) => s + l.quantity * l.unitPrice, 0);
}

export function clearCart(): void {
  saveCart([]);
}
