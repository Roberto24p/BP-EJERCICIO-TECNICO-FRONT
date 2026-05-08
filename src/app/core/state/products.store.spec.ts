import { TestBed } from '@angular/core/testing';

import { ProductsStore } from './products.store';

describe('ProductsStore', () => {
  let store: ProductsStore;

  const productA = {
    id: 'a',
    name: 'A',
    description: 'desc a',
    logo: '',
    date_release: '2030-01-01',
    date_revision: '2031-01-01',
  };
  const productB = { ...productA, id: 'b', name: 'B' };

  beforeEach(() => {
    TestBed.configureTestingModule({});
    store = TestBed.inject(ProductsStore);
  });

  it('inicia con una lista vacía', () => {
    expect(store.products()).toEqual([]);
  });

  it('guarda y devuelve los productos con set()', () => {
    store.set([productA, productB]);
    expect(store.products().length).toBe(2);
  });

  it('encuentra un producto por id', () => {
    store.set([productA, productB]);
    expect(store.findById('b')?.name).toBe('B');
  });

  it('elimina un producto por id', () => {
    store.set([productA, productB]);
    store.remove('a');
    expect(store.products()).toEqual([productB]);
  });
});
