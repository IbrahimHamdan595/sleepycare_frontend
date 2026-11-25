import { beforeEach, describe, expect, it } from 'vitest';
import { useCartStore, type Product } from '@/lib/store/cart';

const wipes: Product = { id: 'p1', name: 'Wipes', price: 4.5, image_url: '', category: '', description: '', stock: 2 };
const soldOut: Product = { ...wipes, id: 'p2', name: 'Sold out', stock: 0 };
const cart = () => useCartStore.getState();

beforeEach(() => cart().clearCart());

describe('cart', () => {
  it('adds up to the stock and says when it cannot add more', () => {
    expect(cart().addItem(wipes)).toBe(true);
    expect(cart().addItem(wipes)).toBe(true);
    expect(cart().addItem(wipes)).toBe(false);
    expect(cart().items).toEqual([{ ...wipes, quantity: 2 }]);
  });

  it('never adds a sold-out product', () => {
    expect(cart().addItem(soldOut)).toBe(false);
    expect(cart().items).toEqual([]);
  });

  it('keeps typed quantities within the stock', () => {
    cart().addItem(wipes);
    cart().updateQuantity('p1', 99);
    expect(cart().items[0].quantity).toBe(2);
  });

  it('removes an item set to zero', () => {
    cart().addItem(wipes);
    cart().updateQuantity('p1', 0);
    expect(cart().items).toEqual([]);
  });
});
