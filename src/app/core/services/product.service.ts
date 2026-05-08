import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, map } from 'rxjs';

import { environment } from '@env/environment';
import {
  Product,
  ProductDeletionResponse,
  ProductListResponse,
  ProductMutationResponse,
  ProductPayload,
  ProductUpdatePayload,
} from '../models';

@Injectable({ providedIn: 'root' })
export class ProductService {
  private readonly http = inject(HttpClient);
  private readonly endpoint = `${environment.apiBaseUrl}${environment.apiProductsPath}`;

  getAll(): Observable<Product[]> {
    return this.http
      .get<ProductListResponse>(this.endpoint)
      .pipe(map((response) => response.data));
  }

  create(product: ProductPayload): Observable<ProductMutationResponse> {
    return this.http.post<ProductMutationResponse>(this.endpoint, product);
  }

  update(id: string, product: ProductUpdatePayload): Observable<ProductMutationResponse> {
    return this.http.put<ProductMutationResponse>(`${this.endpoint}/${id}`, product);
  }

  delete(id: string): Observable<ProductDeletionResponse> {
    return this.http.delete<ProductDeletionResponse>(`${this.endpoint}/${id}`);
  }

  verify(id: string): Observable<boolean> {
    return this.http.get<boolean>(`${this.endpoint}/verification/${id}`);
  }
}
