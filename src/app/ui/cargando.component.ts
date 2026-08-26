import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Indicador de "espera un momento" mientras llegan los datos. */
@Component({
  selector: 'app-cargando',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center justify-center gap-3 px-6 py-10 text-slate-500" role="status">
      <span
        class="h-5 w-5 animate-spin rounded-full border-2 border-slate-300 border-t-marca-600"
        aria-hidden="true"
      ></span>
      <span class="text-sm font-medium">{{ texto() }}</span>
    </div>
  `,
})
export class CargandoComponent {
  readonly texto = input('Cargando…');
}
