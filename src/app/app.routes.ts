import { Routes } from '@angular/router';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    redirectTo: 'productos',
  },
  {
    path: 'productos',
    loadComponent: () =>
      import('@features/products/pages/product-list/product-list.component').then(
        (m) => m.ProductListComponent,
      ),
    title: 'BANCO | Productos',
  },
  {
    path: 'productos/nuevo',
    loadComponent: () =>
      import('@features/products/pages/product-form/product-form.component').then(
        (m) => m.ProductFormComponent,
      ),
    title: 'BANCO | Nuevo producto',
  },
  {
    path: 'productos/:id/editar',
    loadComponent: () =>
      import('@features/products/pages/product-form/product-form.component').then(
        (m) => m.ProductFormComponent,
      ),
    title: 'BANCO | Editar producto',
  },
  {
    path: '**',
    redirectTo: 'productos',
  },
];
