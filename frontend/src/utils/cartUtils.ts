import type { Cart, CartItem } from '../types'

export function normalizeCart(data: Cart | null | undefined): Cart | null {
  if (!data) return null
  return {
    ...data,
    subtotal: Number(data.subtotal) || 0,
    item_count: Number(data.item_count) || 0,
    items: (data.items || []).map((item) => normalizeCartItem(item)),
  }
}

export function normalizeCartItem(item: CartItem): CartItem {
  return {
    ...item,
    quantity: Number(item.quantity) || 0,
    line_total: Number(item.line_total) || 0,
    product: item.product
      ? {
          ...item.product,
          price: Number(item.product.price) || 0,
          effective_price: Number(item.product.effective_price) || Number(item.product.price) || 0,
          discounted_price: item.product.discounted_price
            ? Number(item.product.discounted_price)
            : null,
          rating: Number(item.product.rating) || 0,
        }
      : item.product,
  }
}

export function formatCurrency(value: number | string): string {
  return Number(value || 0).toFixed(2)
}
