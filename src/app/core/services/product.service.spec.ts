import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';

import { environment } from '@env/environment';
import { ProductService } from './product.service';

describe('ProductService', () => {
  let service: ProductService;
  let httpMock: HttpTestingController;

  const baseUrl = `${environment.apiBaseUrl}${environment.apiProductsPath}`;

  const product = {
    id: 'trj-crd',
    name: 'Tarjeta',
    description: 'Una descripción',
    logo: 'logo.png',
    date_release: '2025-01-01',
    date_revision: '2026-01-01',
  };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(ProductService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('getAll() devuelve la lista de productos del endpoint', () => {
    let result: any;
    service.getAll().subscribe((products) => (result = products));

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('GET');
    req.flush({ data: [product] });

    expect(result).toEqual([product]);
  });

  it('create() hace POST con el producto', () => {
    service.create(product).subscribe();

    const req = httpMock.expectOne(baseUrl);
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual(product);
    req.flush({ message: 'ok', data: product });
  });

  it('update() hace PUT con el id en la URL', () => {
    const { id, ...payload } = product;
    service.update(id, payload).subscribe();

    const req = httpMock.expectOne(`${baseUrl}/${id}`);
    expect(req.request.method).toBe('PUT');
    req.flush({ message: 'ok', data: product });
  });

  it('delete() hace DELETE al endpoint con el id', () => {
    service.delete('trj-crd').subscribe();

    const req = httpMock.expectOne(`${baseUrl}/trj-crd`);
    expect(req.request.method).toBe('DELETE');
    req.flush({ message: 'ok' });
  });
});
