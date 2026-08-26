import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Indicador industrial de carga de datos */
@Component({
  selector: 'app-cargando',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center gap-3 px-6 py-12 text-slate-500" role="status">
      <div class="relative flex h-8 w-8 items-center justify-center">
        <span class="absolute h-8 w-8 animate-ping rounded-full bg-marca-400 opacity-20"></span>
        <span class="h-6 w-6 animate-spin rounded-full border-2 border-slate-200 border-t-marca-600"></span>
      </div>
      <span class="text-xs font-semibold uppercase tracking-wider text-slate-500">{{ texto() }}</span>
    </div>
  `,
})
export class CargandoComponent {
  readonly texto = input('Cargando información…');
}

