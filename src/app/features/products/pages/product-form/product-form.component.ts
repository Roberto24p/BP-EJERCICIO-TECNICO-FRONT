import {
  ChangeDetectionStrategy,
  Component,
  DestroyRef,
  computed,
  effect,
  inject,
  input,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';

import { HttpFailure } from '@core/interceptors/http-error.interceptor';
import { Product } from '@core/models';
import { ProductService } from '@core/services/product.service';
import { ToastService } from '@core/services/toast.service';
import { ProductsStore } from '@core/state/products.store';

import {
  addOneYearIso,
  dateAtLeastTodayValidator,
  idAvailableValidator,
} from '../../validators/product-form.validators';

@Component({
  selector: 'app-product-form',
  imports: [ReactiveFormsModule],
  templateUrl: './product-form.component.html',
  styleUrl: './product-form.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductFormComponent {
  private readonly fb = inject(FormBuilder).nonNullable;
  private readonly productService = inject(ProductService);
  private readonly router = inject(Router);
  private readonly store = inject(ProductsStore);
  private readonly toast = inject(ToastService);
  private readonly destroyRef = inject(DestroyRef);

  readonly id = input<string | undefined>(undefined);
  readonly isEdit = computed(() => !!this.id());
  readonly title = computed(() => (this.isEdit() ? 'Editar producto' : 'Formulario de Registro'));

  readonly submitting = signal(false);
  readonly submitError = signal<string | null>(null);

  readonly form = this.fb.group({
    id: this.fb.control('', {
      validators: [
        Validators.required,
        Validators.minLength(3),
        Validators.maxLength(10),
      ],
      asyncValidators: [idAvailableValidator(this.productService)],
      updateOn: 'blur',
    }),
    name: this.fb.control('', [
      Validators.required,
      Validators.minLength(5),
      Validators.maxLength(100),
    ]),
    description: this.fb.control('', [
      Validators.required,
      Validators.minLength(10),
      Validators.maxLength(200),
    ]),
    logo: this.fb.control('', [Validators.required]),
    date_release: this.fb.control('', [
      Validators.required,
      dateAtLeastTodayValidator,
    ]),
    date_revision: this.fb.control({ value: '', disabled: true }, [
      Validators.required,
    ]),
  });

  readonly disabled = computed(() => this.submitting() || this.form.pending);

  constructor() {
    this.form.controls.date_release.valueChanges
      .pipe(takeUntilDestroyed(this.destroyRef))
      .subscribe((value) => {
        const next = value ? addOneYearIso(value) : '';
        this.form.controls.date_revision.setValue(next, { emitEvent: false });
      });

    effect(() => {
      const id = this.id();
      if (id) this.enterEditMode(id);
    });
  }

  private enterEditMode(id: string): void {
    const idControl = this.form.controls.id;
    idControl.clearAsyncValidators();
    idControl.disable({ emitEvent: false });

    const selected = this.store.selected();
    if (selected?.id === id) {
      this.populateForm(selected);
      return;
    }

    const cached = this.store.findById(id);
    if (cached) {
      this.populateForm(cached);
      return;
    }

    this.submitting.set(true);
    this.productService.getAll().subscribe({
      next: (products) => {
        this.submitting.set(false);
        this.store.set(products);
        const product = products.find((p) => p.id === id);
        if (product) {
          this.populateForm(product);
        } else {
          this.submitError.set('Producto no encontrado.');
        }
      },
      error: (failure: HttpFailure) => {
        this.submitting.set(false);
        this.submitError.set(failure.message);
      },
    });
  }

  private populateForm(product: Product): void {
    this.form.patchValue({
      id: product.id,
      name: product.name,
      description: product.description,
      logo: product.logo,
      date_release: product.date_release,
    });
    this.form.controls.date_revision.setValue(product.date_revision, { emitEvent: false });
  }

  onSubmit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const id = this.id();
    const payload = this.form.getRawValue();
    this.submitting.set(true);
    this.submitError.set(null);

    const request$ = id
      ? this.productService.update(id, {
          name: payload.name,
          description: payload.description,
          logo: payload.logo,
          date_release: payload.date_release,
          date_revision: payload.date_revision,
        })
      : this.productService.create(payload);

    request$.subscribe({
      next: ({ data }) => {
        this.submitting.set(false);
        if (data) this.store.upsert({ ...data, id: id ?? data.id });
        this.toast.success(
          id
            ? 'Producto actualizado exitosamente'
            : 'Producto creado exitosamente',
        );
        this.router.navigate(['/productos']);
      },
      error: (failure: HttpFailure) => {
        this.submitting.set(false);
        this.submitError.set(failure.message);
      },
    });
  }

  onReset(): void {
    if (this.isEdit()) {
      const cached = this.store.findById(this.id()!);
      if (cached) this.populateForm(cached);
    } else {
      this.form.reset();
    }
    this.submitError.set(null);
  }

  hasError(field: keyof typeof this.form.controls, ...errors: string[]): boolean {
    const control = this.form.controls[field];
    if (!control.touched && !control.dirty) return false;
    if (errors.length === 0) return control.invalid;
    return errors.some((err) => control.hasError(err));
  }
}
