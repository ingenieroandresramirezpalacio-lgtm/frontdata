import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Pastilla de color con el estado de una orden. El color comunica tan
 * rapido como el texto: verde = trabajando ahora, gris = terminada.
 */
@Component({
  selector: 'app-etiqueta-estado',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap"
      [class]="clases()"
    >
      <span class="h-1.5 w-1.5 rounded-full bg-current" aria-hidden="true"></span>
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
        return 'bg-emerald-100 text-emerald-800';
      case 'pendiente':
        return 'bg-amber-100 text-amber-800';
      case 'finalizada':
        return 'bg-slate-200 text-slate-700';
      case 'cancelada':
        return 'bg-red-100 text-red-700';
      case 'exportacion':
        return 'bg-sky-100 text-sky-800';
      default:
        return 'bg-slate-100 text-slate-600';
    }
  });
}
