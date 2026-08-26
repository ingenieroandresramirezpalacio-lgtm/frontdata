import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type TonoIndicador = 'neutral' | 'marca' | 'verde' | 'azul' | 'ambar';

/**
 * KPI Métrico Industrial: visualización de datos numéricos con tipografía
 * monoespaciada tabular de alta legibilidad y etiqueta explicativa si no hay dato.
 */
@Component({
  selector: 'app-indicador',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  template: `
    <div
      class="group relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white p-4.5 shadow-xs transition-all duration-200 hover:border-slate-300 hover:shadow-sm"
    >
      <div class="flex items-center justify-between gap-2">
        <p class="text-[11px] font-bold uppercase tracking-wider text-slate-500">{{ nombre() }}</p>
        <span [class]="bordeAcento()" class="h-2 w-2 rounded-full ring-2 ring-white"></span>
      </div>

      @if (valor() === null || valor() === undefined) {
        <p class="mt-2 text-2xl font-bold font-mono tracking-tight text-slate-300">—</p>
        @if (faltante()) {
          <p class="mt-1 text-xs font-medium text-slate-400 leading-tight">{{ faltante() }}</p>
        }
      } @else {
        <div class="mt-2 flex items-baseline gap-1.5">
          <span class="text-2xl sm:text-3xl font-extrabold font-mono tracking-tight text-slate-900 tabular-nums">
            {{ valor() | number: '1.0-2' }}
          </span>
          @if (unidad()) {
            <span class="text-xs font-bold uppercase tracking-wider text-slate-500">{{ unidad() }}</span>
          }
        </div>
      }
    </div>
  `,
})
export class IndicadorComponent {
  readonly nombre = input.required<string>();
  readonly valor = input<number | null | undefined>(null);
  readonly unidad = input('');
  readonly faltante = input('');
  readonly tono = input<TonoIndicador>('neutral');

  protected readonly bordeAcento = computed(() => {
    switch (this.tono()) {
      case 'marca':
        return 'bg-marca-500';
      case 'verde':
        return 'bg-emerald-500';
      case 'azul':
        return 'bg-sky-500';
      case 'ambar':
        return 'bg-amber-500';
      default:
        return 'bg-slate-300';
    }
  });
}

