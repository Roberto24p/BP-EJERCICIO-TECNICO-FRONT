import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Router } from '@angular/router';
import { of } from 'rxjs';

import { ProductService } from '@core/services/product.service';
import { ProductsStore } from '@core/state/products.store';

import { ProductFormComponent } from './product-form.component';

describe('ProductFormComponent', () => {
  let fixture: ComponentFixture<ProductFormComponent>;
  let component: ProductFormComponent;
  let productService: any;
  let router: any;

  beforeEach(async () => {
    productService = {
      verify: jest.fn(() => of(false)),
      create: jest.fn(() => of({ message: 'ok', data: {} })),
      update: jest.fn(() => of({ message: 'ok', data: {} })),
      getAll: jest.fn(() => of([])),
    };
    router = { navigate: jest.fn(() => Promise.resolve(true)) };

    await TestBed.configureTestingModule({
      imports: [ProductFormComponent],
      providers: [
        { provide: ProductService, useValue: productService },
        { provide: Router, useValue: router },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(ProductFormComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => fixture.destroy());

  it('muestra el título "Formulario de Registro" en modo creación', () => {
    const title = fixture.nativeElement.querySelector('.product-form__title');
    expect(title.textContent).toContain('Formulario de Registro');
  });

  it('muestra "Este campo es requerido!" cuando los campos están vacíos', () => {
    component.form.markAllAsTouched();
    fixture.detectChanges();

    expect(fixture.nativeElement.textContent).toContain('Este campo es requerido!');
  });

  it('autocompleta date_revision con date_release más un año', () => {
    component.form.controls.date_release.setValue('2030-05-15');

    expect(component.form.controls.date_revision.value).toBe('2031-05-15');
  });

  it('llama a create() y navega al listado al enviar el formulario', () => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const releaseDate = tomorrow.toISOString().slice(0, 10);

    component.form.controls.id.setValue('new-id');
    component.form.controls.name.setValue('Tarjeta Crédito');
    component.form.controls.description.setValue('Descripción del producto');
    component.form.controls.logo.setValue('https://example.com/logo.png');
    component.form.controls.date_release.setValue(releaseDate);

    component.onSubmit();

    expect(productService.create).toHaveBeenCalled();
    expect(router.navigate).toHaveBeenCalledWith(['/productos']);
  });

  describe('en modo edición', () => {
    const product = {
      id: 'trj-crd',
      name: 'Tarjetas de Crédito',
      description: 'Tarjeta de consumo bajo la modalidad de crédito',
      logo: 'https://example.com/logo.png',
      date_release: '2030-01-01',
      date_revision: '2031-01-01',
    };

    beforeEach(() => {
      const store = TestBed.inject(ProductsStore);
      store.set([product]);
      fixture.componentRef.setInput('id', 'trj-crd');
      fixture.detectChanges();
    });

    it('muestra el título "Editar producto"', () => {
      const title = fixture.nativeElement.querySelector('.product-form__title');
      expect(title.textContent).toContain('Editar producto');
    });

    it('deshabilita el campo ID', () => {
      expect(component.form.controls.id.disabled).toBe(true);
    });

    it('rellena el formulario con los datos del producto', () => {
      expect(component.form.controls.name.value).toBe(product.name);
      expect(component.form.controls.description.value).toBe(product.description);
    });

    it('llama a update() al enviar el formulario', () => {
      component.form.controls.name.setValue('Nombre actualizado');
      component.onSubmit();

      expect(productService.update).toHaveBeenCalled();
      const [id, payload] = productService.update.mock.calls[0];
      expect(id).toBe('trj-crd');
      expect(payload).not.toHaveProperty('id');
    });
  });
});
