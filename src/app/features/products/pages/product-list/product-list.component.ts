import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { HttpFailure } from '@core/interceptors/http-error.interceptor';
import { Product } from '@core/models';
import { ProductService } from '@core/services/product.service';
import { ProductsStore } from '@core/state/products.store';
import {
  ConfirmDialogComponent,
} from '@shared/components/confirm-dialog/confirm-dialog.component';
import { ProductLogoComponent } from '@shared/components/product-logo/product-logo.component';
import { RowMenuComponent } from '@shared/components/row-menu/row-menu.component';
import { DateEsPipe } from '@shared/pipes/date-es.pipe';

const SKELETON_ROW_COUNT = 5;
export const PAGE_SIZE_OPTIONS = [5, 10, 20] as const;
export type PageSize = (typeof PAGE_SIZE_OPTIONS)[number];

@Component({
  selector: 'app-product-list',
  imports: [
    RouterLink,
    ProductLogoComponent,
    RowMenuComponent,
    ConfirmDialogComponent,
    DateEsPipe,
  ],
  templateUrl: './product-list.component.html',
  styleUrl: './product-list.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductListComponent implements OnInit {
  private readonly productService = inject(ProductService);
  private readonly store = inject(ProductsStore);
  private readonly router = inject(Router);

  readonly products = signal<Product[]>([]);
  readonly loading = signal<boolean>(false);
  readonly error = signal<string | null>(null);

  readonly query = signal<string>('');
  readonly pageSize = signal<PageSize>(PAGE_SIZE_OPTIONS[0]);

  readonly productToDelete = signal<Product | null>(null);
  readonly deleting = signal(false);
  readonly deleteError = signal<string | null>(null);

  readonly filtered = computed(() => {
    const term = this.query().trim().toLowerCase();
    if (!term) return this.products();
    return this.products().filter((product) =>
      [product.name, product.description, product.id]
        .some((field) => field.toLowerCase().includes(term)),
    );
  });

  readonly displayed = computed(() => this.filtered().slice(0, this.pageSize()));

  readonly deleteMessage = computed(() => {
    const product = this.productToDelete();
    if (!product) return '';
    return `¿Estás seguro de eliminar el producto ${product.name}?`;
  });

  protected readonly skeletonRows = Array.from({ length: SKELETON_ROW_COUNT });
  protected readonly pageSizeOptions = PAGE_SIZE_OPTIONS;

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.loading.set(true);
    this.error.set(null);
    this.productService.getAll().subscribe({
      next: (products) => {
        this.products.set(products);
        this.store.set(products);
        this.loading.set(false);
      },
      error: (failure: HttpFailure) => {
        this.error.set(failure.message);
        this.loading.set(false);
      },
    });
  }

  trackById(_index: number, product: Product): string {
    return product.id;
  }

  onQueryChange(event: Event): void {
    this.query.set((event.target as HTMLInputElement).value);
  }

  onPageSizeChange(event: Event): void {
    const value = Number((event.target as HTMLSelectElement).value);
    if (PAGE_SIZE_OPTIONS.includes(value as PageSize)) {
      this.pageSize.set(value as PageSize);
    }
  }

  onEdit(product: Product): void {
    this.store.select(product);
    this.router.navigate(['/productos', product.id, 'editar']);
  }

  onDeleteRequest(product: Product): void {
    this.deleteError.set(null);
    this.productToDelete.set(product);
  }

  onDeleteCancel(): void {
    if (this.deleting()) return;
    this.productToDelete.set(null);
    this.deleteError.set(null);
  }

  onDeleteConfirm(): void {
    const product = this.productToDelete();
    if (!product) return;

    this.deleting.set(true);
    this.deleteError.set(null);

    this.productService.delete(product.id).subscribe({
      next: () => {
        this.deleting.set(false);
        this.productToDelete.set(null);
        this.products.update((list) => list.filter((p) => p.id !== product.id));
        this.store.remove(product.id);
      },
      error: (failure: HttpFailure) => {
        this.deleting.set(false);
        this.deleteError.set(failure.message);
      },
    });
  }
}
