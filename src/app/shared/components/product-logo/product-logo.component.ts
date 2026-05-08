import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';

@Component({
  selector: 'app-product-logo',
  template: `
    <div class="product-logo" role="img" [attr.aria-label]="alt()">
      @if (src() && !imgError()) {
        <img class="product-logo__img" [src]="src()" [alt]="alt()" (error)="onError()" />
      } @else {
        <span class="product-logo__fallback" aria-hidden="true">{{ initials() }}</span>
      }
    </div>
  `,
  styleUrl: './product-logo.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ProductLogoComponent {
  readonly src = input<string>('');
  readonly alt = input<string>('');

  protected readonly imgError = signal(false);

  protected readonly initials = computed(() => {
    const parts = this.alt().trim().split(/\s+/).filter(Boolean);
    const first = parts[0]?.[0] ?? '';
    const second = parts[1]?.[0] ?? '';
    return (first + second).toUpperCase() || '?';
  });

  protected onError(): void {
    this.imgError.set(true);
  }
}
