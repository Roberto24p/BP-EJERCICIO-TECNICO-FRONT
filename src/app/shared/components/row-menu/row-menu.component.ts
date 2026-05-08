import {
  ChangeDetectionStrategy,
  Component,
  ElementRef,
  HostListener,
  inject,
  output,
  signal,
} from '@angular/core';

@Component({
  selector: 'app-row-menu',
  template: `
    <div class="row-menu">
      <button
        type="button"
        class="row-menu__trigger"
        aria-label="Acciones del producto"
        aria-haspopup="menu"
        [attr.aria-expanded]="isOpen()"
        (click)="toggle()"
      >
        <span class="row-menu__dot"></span>
        <span class="row-menu__dot"></span>
        <span class="row-menu__dot"></span>
      </button>

      @if (isOpen()) {
        <div class="row-menu__dropdown" role="menu">
          <button type="button" role="menuitem" class="row-menu__item" (click)="onEdit()">
            Editar
          </button>
          <button type="button" role="menuitem" class="row-menu__item" (click)="onDelete()">
            Eliminar
          </button>
        </div>
      }
    </div>
  `,
  styleUrl: './row-menu.component.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class RowMenuComponent {
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);

  readonly editClick = output<void>();
  readonly deleteClick = output<void>();

  readonly isOpen = signal(false);

  toggle(): void {
    this.isOpen.update((value) => !value);
  }

  close(): void {
    this.isOpen.set(false);
  }

  protected onEdit(): void {
    this.close();
    this.editClick.emit();
  }

  protected onDelete(): void {
    this.close();
    this.deleteClick.emit();
  }

  @HostListener('document:click', ['$event.target'])
  onDocumentClick(target: EventTarget | null): void {
    if (!this.isOpen()) return;
    if (target instanceof Node && this.host.nativeElement.contains(target)) return;
    this.close();
  }

  @HostListener('document:keydown.escape')
  onEscape(): void {
    if (this.isOpen()) this.close();
  }
}
