import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of, throwError } from 'rxjs';

import { ProductService } from '@core/services/product.service';

import { ProductListComponent } from './product-list.component';

describe('ProductListComponent', () => {
  let fixture: ComponentFixture<ProductListComponent>;

  const products = [
    {
      id: 'trj-crd',
      name: 'Tarjetas de Crédito',
      description: 'Tarjeta de consumo',
      logo: 'logo.png',
      date_release: '2025-01-01',
      date_revision: '2026-01-01',
    },
    {
      id: 'cta-aho',
      name: 'Cuenta Ahorros',
      description: 'Cuenta de ahorros',
      logo: 'logo.png',
      date_release: '2025-03-15',
      date_revision: '2026-03-15',
    },
  ];

  const buildComponent = (service: any) => {
    TestBed.configureTestingModule({
      imports: [ProductListComponent],
      providers: [
        provideRouter([]),
        { provide: ProductService, useValue: service },
      ],
    });
    fixture = TestBed.createComponent(ProductListComponent);
    fixture.detectChanges();
  };

  afterEach(() => fixture?.destroy());

  it('renderiza una fila por cada producto', () => {
    buildComponent({ getAll: () => of(products) });

    const rows = fixture.nativeElement.querySelectorAll('.products-table__row');
    expect(rows.length).toBe(2);
    expect(rows[0].textContent).toContain('Tarjetas de Crédito');
  });

  it('formatea las fechas como DD/MM/YYYY', () => {
    buildComponent({ getAll: () => of(products) });

    const firstRow = fixture.nativeElement.querySelector('.products-table__row');
    expect(firstRow.textContent).toContain('01/01/2025');
  });

  it('muestra el contador de resultados', () => {
    buildComponent({ getAll: () => of(products) });

    const count = fixture.nativeElement.querySelector('.products-page__count');
    expect(count.textContent).toContain('2 Resultados');
  });

  it('muestra el mensaje de error cuando getAll() falla', () => {
    buildComponent({
      getAll: () => throwError(() => ({ status: 500, message: 'Falló', raw: null })),
    });

    const errorState = fixture.nativeElement.querySelector('.products-table__state--error');
    expect(errorState.textContent).toContain('Falló');
  });

  it('muestra el estado vacío cuando no hay productos', () => {
    buildComponent({ getAll: () => of([]) });

    const state = fixture.nativeElement.querySelector('.products-table__state');
    expect(state.textContent).toContain('No hay productos');
  });

  it('filtra productos cuando el usuario escribe en el buscador', () => {
    buildComponent({ getAll: () => of(products) });

    const search = fixture.nativeElement.querySelector('.products-page__search');
    search.value = 'tarjeta';
    search.dispatchEvent(new Event('input'));
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('.products-table__row');
    expect(rows.length).toBe(1);
  });

  it('cambia la cantidad de filas al elegir 10 en el selector', () => {
    const many = Array.from({ length: 15 }, (_, i) => ({ ...products[0], id: `p-${i}` }));
    buildComponent({ getAll: () => of(many) });

    const select = fixture.nativeElement.querySelector('.products-page__page-size-select');
    select.value = '10';
    select.dispatchEvent(new Event('change'));
    fixture.detectChanges();

    const rows = fixture.nativeElement.querySelectorAll('.products-table__row');
    expect(rows.length).toBe(10);
  });

  it('abre el modal de confirmación al hacer click en Eliminar del menú', () => {
    buildComponent({ getAll: () => of(products) });

    const trigger = fixture.nativeElement.querySelector('.row-menu__trigger');
    trigger.click();
    fixture.detectChanges();

    const deleteBtn = fixture.nativeElement.querySelectorAll('.row-menu__item')[1];
    deleteBtn.click();
    fixture.detectChanges();

    const dialog = fixture.nativeElement.querySelector('.confirm-dialog');
    expect(dialog).not.toBeNull();
    expect(fixture.nativeElement.textContent).toContain(products[0].name);
  });

  it('llama a delete() y quita el producto de la lista al confirmar', () => {
    const deleteSpy = jest.fn(() => of({ message: 'ok' }));
    buildComponent({ getAll: () => of(products), delete: deleteSpy });

    const trigger = fixture.nativeElement.querySelector('.row-menu__trigger');
    trigger.click();
    fixture.detectChanges();
    fixture.nativeElement.querySelectorAll('.row-menu__item')[1].click();
    fixture.detectChanges();

    const confirmBtn = fixture.nativeElement.querySelectorAll('.confirm-dialog__actions .btn')[1];
    confirmBtn.click();
    fixture.detectChanges();

    expect(deleteSpy).toHaveBeenCalledWith(products[0].id);
    const rows = fixture.nativeElement.querySelectorAll('.products-table__row');
    expect(rows.length).toBe(1);
  });
});
