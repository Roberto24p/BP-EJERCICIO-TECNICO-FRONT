import { Product } from './product.model';

export interface ProductListResponse {
  data: Product[];
}

export interface ProductMutationResponse {
  message: string;
  data: Product;
}

export interface ProductDeletionResponse {
  message: string;
}

export interface ApiErrorBody {
  name?: string;
  message?: string;
  errors?: unknown;
}
