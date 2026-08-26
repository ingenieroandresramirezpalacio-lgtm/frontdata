import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Contenedor blanco con titulo opcional. Es la caja que agrupa todo en la
 * app: formularios, tablas, bloques de indicadores.
 *
 * Uso:
 *   <app-tarjeta titulo="Órdenes de hoy">
 *     <div acciones><app-boton>Nueva</app-boton></div>
 *     ...contenido...
 *   </app-tarjeta>
 */
@Component({
  selector: 'app-tarjeta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="tarjeta">
      @if (titulo() || subtitulo()) {
        <header
          class="flex flex-wrap items-start justify-between gap-3 border-b border-slate-200 px-5 py-4"
        >
          <div>
            @if (titulo()) {
              <h2 class="text-lg font-bold text-slate-800">{{ titulo() }}</h2>
            }
            @if (subtitulo()) {
              <p class="mt-0.5 text-sm text-slate-500">{{ subtitulo() }}</p>
            }
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <ng-content select="[acciones]" />
          </div>
        </header>
      }
      <div [class]="sinRelleno() ? '' : 'p-5'">
        <ng-content />
      </div>
    </section>
  `,
})
export class TarjetaComponent {
  readonly titulo = input<string>('');
  readonly subtitulo = input<string>('');
  /** Para tablas, que ya traen su propio espaciado. */
  readonly sinRelleno = input(false);
}
