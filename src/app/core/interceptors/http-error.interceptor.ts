import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';

export interface HttpFailure {
  status: number;
  message: string;
  raw: unknown;
}

const DEFAULT_MESSAGE = 'Ocurrió un error inesperado. Inténtalo nuevamente.';

const messageFor = (error: HttpErrorResponse): string => {
  if (error.status === 0) {
    return 'No se pudo conectar con el servidor. Verifica que el backend esté ejecutándose.';
  }
  const body = error.error as { message?: string } | string | null;
  if (typeof body === 'string' && body.length > 0) {
    return body;
  }
  if (body && typeof body === 'object' && body.message) {
    return body.message;
  }
  return error.message || DEFAULT_MESSAGE;
};

export const httpErrorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const failure: HttpFailure = {
        status: error.status,
        message: messageFor(error),
        raw: error.error,
      };
      return throwError(() => failure);
    }),
  );
