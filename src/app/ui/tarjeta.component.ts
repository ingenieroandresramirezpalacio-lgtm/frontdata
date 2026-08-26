import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Contenedor tarjeta con soporte para título, subtítulo, badges y acciones.
 */
@Component({
  selector: 'app-tarjeta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="tarjeta overflow-hidden">
      @if (titulo() || subtitulo()) {
        <header
          class="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 bg-slate-50/50 px-5 py-4"
        >
          <div class="min-w-0">
            @if (titulo()) {
              <h2 class="text-base font-bold tracking-tight text-slate-800">{{ titulo() }}</h2>
            }
            @if (subtitulo()) {
              <p class="mt-0.5 text-xs text-slate-500 font-medium">{{ subtitulo() }}</p>
            }
          </div>
          <div class="flex flex-wrap items-center gap-2">
            <ng-content select="[acciones]" />
          </div>
        </header>
      }
      <div [class]="sinRelleno() ? '' : 'p-5 sm:p-6'">
        <ng-content />
      </div>
    </section>
  `,
})
export class TarjetaComponent {
  readonly titulo = input<string>('');
  readonly subtitulo = input<string>('');
  /** Para tablas o listados que traen su propio espaciado interno */
  readonly sinRelleno = input(false);
}

