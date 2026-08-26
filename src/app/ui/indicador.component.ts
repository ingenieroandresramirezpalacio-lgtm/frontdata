import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Un numero grande con su nombre: los KPI de Analisis y los totales de una
 * orden.
 *
 * Si el valor es null se muestra un guion y la explicacion de por que
 * falta (por ejemplo, "falta la densidad del aceite"): nunca se inventa un
 * cero que parezca un dato real.
 */
@Component({
  selector: 'app-indicador',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  template: `
    <div class="rounded-xl border border-slate-200 bg-white px-4 py-3">
      <p class="text-xs font-semibold tracking-wide text-slate-500 uppercase">{{ nombre() }}</p>
      @if (valor() === null || valor() === undefined) {
        <p class="mt-1 text-2xl font-bold text-slate-300">—</p>
        @if (faltante()) {
          <p class="mt-0.5 text-xs text-slate-400">{{ faltante() }}</p>
        }
      } @else {
        <p class="mt-1 text-2xl font-bold text-slate-800">
          {{ valor() | number: '1.0-2' }}<span class="ml-1 text-base font-semibold text-slate-500">{{
            unidad()
          }}</span>
        </p>
      }
    </div>
  `,
})
export class IndicadorComponent {
  readonly nombre = input.required<string>();
  readonly valor = input<number | null | undefined>(null);
  readonly unidad = input('');
  readonly faltante = input('');
}
