import {
  AbstractControl,
  AsyncValidatorFn,
  ValidationErrors,
  ValidatorFn,
} from '@angular/forms';
import { Observable, catchError, first, map, of } from 'rxjs';

import { ProductService } from '@core/services/product.service';

const parseLocalDate = (iso: string): Date | null => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return null;
  const [, year, month, day] = match.map(Number);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const date = new Date(year, month - 1, day);
  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }
  return date;
};

const todayAtMidnight = (): Date => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return today;
};

export const addOneYearIso = (iso: string): string => {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!match) return '';
  const [, year, month, day] = match;
  return `${Number(year) + 1}-${month}-${day}`;
};

export const dateAtLeastTodayValidator: ValidatorFn = (
  control: AbstractControl,
): ValidationErrors | null => {
  const value = control.value as string | null;
  if (!value) return null;
  const target = parseLocalDate(value);
  if (!target) return { dateInvalid: true };
  return target.getTime() >= todayAtMidnight().getTime()
    ? null
    : { dateNotInFuture: true };
};

export const idAvailableValidator =
  (service: ProductService): AsyncValidatorFn =>
  (control: AbstractControl): Observable<ValidationErrors | null> => {
    const value = (control.value as string | null)?.trim();
    if (!value) return of(null);
    return service.verify(value).pipe(
      first(),
      map((exists) => (exists ? { idTaken: true } : null)),
      catchError(() => of(null)),
    );
  };
