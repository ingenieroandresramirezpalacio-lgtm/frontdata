import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Pastilla de estado de producción con diseño industrial de alta visibilidad
 * y soporte para indicador de pulso en vivo para órdenes activas.
 */
@Component({
  selector: 'app-etiqueta-estado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold tracking-tight whitespace-nowrap select-none ring-1 ring-inset"
      [class]="clases()"
    >
      @if (estado() === 'en_produccion') {
        <span class="relative flex h-2 w-2" aria-hidden="true">
          <span class="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75"></span>
          <span class="relative inline-flex h-2 w-2 rounded-full bg-emerald-500"></span>
        </span>
      } @else {
        <span class="h-1.5 w-1.5 rounded-full bg-current opacity-80" aria-hidden="true"></span>
      }
      {{ texto() }}
    </span>
  `,
})
export class EtiquetaEstadoComponent {
  readonly estado = input.required<string>();
  readonly texto = input.required<string>();

  protected readonly clases = computed(() => {
    switch (this.estado()) {
      case 'en_produccion':
        return 'bg-emerald-50 text-emerald-800 ring-emerald-600/20';
      case 'pendiente':
        return 'bg-amber-50 text-amber-800 ring-amber-600/20';
      case 'finalizada':
        return 'bg-slate-100 text-slate-700 ring-slate-400/20';
      case 'cancelada':
        return 'bg-rose-50 text-rose-700 ring-rose-600/20';
      case 'exportacion':
        return 'bg-sky-50 text-sky-800 ring-sky-600/20';
      default:
        return 'bg-slate-100 text-slate-600 ring-slate-300';
    }
  });
}

