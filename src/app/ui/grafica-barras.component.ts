import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export interface BarraDato {
  etiqueta: string;
  valor: number;
}

/**
 * Grafica de barras horizontales hecha solo con HTML y CSS.
 *
 * A proposito no se usa ninguna libreria de graficas: son pocos datos, se
 * leen mejor asi, funciona sin JavaScript pesado y la app carga rapido en
 * los equipos de planta.
 */
@Component({
  selector: 'app-grafica-barras',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [DecimalPipe],
  template: `
    @if (datos().length === 0) {
      <p class="py-6 text-center text-sm text-slate-400">Todavía no hay datos para mostrar.</p>
    } @else {
      <ul class="space-y-3">
        @for (dato of datos(); track dato.etiqueta) {
          <li>
            <div class="mb-1 flex items-baseline justify-between gap-3 text-sm">
              <span class="font-medium text-slate-700">{{ dato.etiqueta }}</span>
              <span class="font-semibold text-slate-600 tabular-nums">
                {{ dato.valor | number: '1.0-2' }} {{ unidad() }}
              </span>
            </div>
            <div class="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                class="h-full rounded-full bg-marca-500"
                [style.width.%]="porcentaje(dato.valor)"
              ></div>
            </div>
          </li>
        }
      </ul>
    }
  `,
})
export class GraficaBarrasComponent {
  readonly datos = input.required<BarraDato[]>();
  readonly unidad = input('kg');

  private readonly maximo = computed(() =>
    this.datos().reduce((mayor, dato) => Math.max(mayor, Number(dato.valor)), 0),
  );

  protected porcentaje(valor: number): number {
    const maximo = this.maximo();
    return maximo > 0 ? (Number(valor) / maximo) * 100 : 0;
  }
}
