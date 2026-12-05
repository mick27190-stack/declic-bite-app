import { describe, it, expect } from 'vitest';
import { setSupplementSizePrices, getSupplementPriceForSize } from './pricing';
import { computeLinePriceLocally } from './orderPricing';

describe('prix des suppléments selon la taille', () => {
  it('applique le tarif de la taille choisie sur une pizza', () => {
    setSupplementSizePrices({ senior: 1, mega: 1.5, 'super-mega': 2 });
    expect(getSupplementPriceForSize('mega')).toBe(1.5);
    const line = computeLinePriceLocally({
      pizza: { id: 'reine', category: 'classiques' },
      size: { id: 'super-mega' },
      supplements: [{ id: 'jambon', price: 1 }, { id: 'oeuf', price: 1 }],
      quantity: 1,
    });
    expect(line.supplementsTotal).toBe(4);
  });
});
