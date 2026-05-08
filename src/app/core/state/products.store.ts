import { Injectable, signal } from '@angular/core';

import { Product } from '@core/models';

@Injectable({ providedIn: 'root' })
export class ProductsStore {
  private readonly state = signal<Product[]>([]);
  private readonly selectedState = signal<Product | null>(null);

  readonly products = this.state.asReadonly();
  readonly selected = this.selectedState.asReadonly();

  set(products: Product[]): void {
    this.state.set(products);
  }

  remove(id: string): void {
    this.state.update((list) => list.filter((p) => p.id !== id));
    if (this.selectedState()?.id === id) this.selectedState.set(null);
  }

  upsert(product: Product): void {
    this.state.update((list) => {
      const index = list.findIndex((p) => p.id === product.id);
      if (index === -1) return [...list, product];
      const next = list.slice();
      next[index] = product;
      return next;
    });
  }

  findById(id: string): Product | undefined {
    return this.state().find((p) => p.id === id);
  }

  select(product: Product | null): void {
    this.selectedState.set(product);
  }
}
