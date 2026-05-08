import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  input,
  output,
} from '@angular/core';

@Component({
  selector: 'app-confirm-dialog',
  template: `
    @if (open()) {
      <div
        class="confirm-dialog__backdrop"
        role="presentation"
        (click)="onCancel()"
      >
        <div
          class="confirm-dialog"
          role="dialog"
          aria-modal="true"
          [attr.aria-labelledby]="'confirm-dialog-message'"
          (click)="$event.stopPropagation()"
        >
          <p id="confirm-dialog-message" class="confirm-dialog__message">
            {{ message() }}
          </p>
          <div class="confirm-dialog__actions">
            <button
              type="button"
              class="btn btn--secondary"
              [disabled]="busy()"
              (click)="onCancel()"
            >
              {{ cancelLabel() }}
            </button>
            <button
              type="button"
              class="btn btn--primary"
              [disabled]="busy()"
              (click)="onConfirm()"
            >
              {{ confirmLabel() }}
            </button>
          </div>
        </div>
      </div>
    }
  `,
  styleUrl: './confirm-dialog.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ConfirmDialogComponent {
  readonly open = input<boolean>(false);
  readonly message = input<string>('¿Estás seguro?');
  readonly confirmLabel = input<string>('Confirmar');
  readonly cancelLabel = input<string>('Cancelar');
  readonly busy = input<boolean>(false);

  readonly confirmed = output<void>();
  readonly cancelled = output<void>();

  protected onConfirm(): void {
    if (this.busy()) return;
    this.confirmed.emit();
  }

  protected onCancel(): void {
    if (this.busy()) return;
    this.cancelled.emit();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.open() && !this.busy()) this.cancelled.emit();
  }
}
