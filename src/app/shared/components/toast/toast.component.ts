import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { ToastService } from '@core/services/toast.service';

@Component({
  selector: 'app-toast',
  template: `
    @if (toast(); as t) {
      <div
        class="toast toast--{{ t.type }}"
        role="status"
        aria-live="polite"
        (click)="dismiss()"
      >
        <span class="toast__icon" aria-hidden="true">
          @if (t.type === 'success') {
            ✓
          } @else {
            !
          }
        </span>
        <span class="toast__text">{{ t.text }}</span>
      </div>
    }
  `,
  styleUrl: './toast.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ToastComponent {
  private readonly service = inject(ToastService);
  readonly toast = this.service.current;

  protected dismiss(): void {
    this.service.dismiss();
  }
}
