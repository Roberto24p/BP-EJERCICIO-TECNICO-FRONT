import { Injectable, signal } from '@angular/core';

export type ToastType = 'success' | 'error';

export interface Toast {
  text: string;
  type: ToastType;
}

const DEFAULT_DURATION_MS = 3000;

@Injectable({ providedIn: 'root' })
export class ToastService {
  private readonly state = signal<Toast | null>(null);
  private timeoutId: ReturnType<typeof setTimeout> | null = null;

  readonly current = this.state.asReadonly();

  success(text: string, durationMs = DEFAULT_DURATION_MS): void {
    this.show({ text, type: 'success' }, durationMs);
  }

  error(text: string, durationMs = DEFAULT_DURATION_MS): void {
    this.show({ text, type: 'error' }, durationMs);
  }

  dismiss(): void {
    this.state.set(null);
    if (this.timeoutId) {
      clearTimeout(this.timeoutId);
      this.timeoutId = null;
    }
  }

  private show(toast: Toast, durationMs: number): void {
    if (this.timeoutId) clearTimeout(this.timeoutId);
    this.state.set(toast);
    this.timeoutId = setTimeout(() => this.dismiss(), durationMs);
  }
}
