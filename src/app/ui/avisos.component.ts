import { ChangeDetectionStrategy, Component, inject } from '@angular/core';

import { NotificacionesService } from '../core/servicios/notificaciones.service';

/**
 * Dibuja los avisos flotantes que publica NotificacionesService. Va una
 * sola vez, en el layout: ninguna pantalla tiene que preocuparse por esto.
 */
@Component({
  selector: 'app-avisos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div
      class="pointer-events-none fixed inset-x-0 bottom-4 z-50 flex flex-col items-center gap-2 px-4 sm:right-4 sm:bottom-4 sm:left-auto sm:items-end"
      aria-live="polite"
    >
      @for (aviso of servicio.avisos(); track aviso.id) {
        <div
          class="pointer-events-auto flex w-full max-w-md items-start gap-3 rounded-lg border px-4 py-3 shadow-lg"
          [class]="estilo(aviso.tipo)"
        >
          <p class="flex-1 text-sm font-medium">{{ aviso.mensaje }}</p>
          <button
            type="button"
            class="shrink-0 text-lg leading-none opacity-60 hover:opacity-100"
            (click)="servicio.cerrar(aviso.id)"
            aria-label="Cerrar aviso"
          >
            ×
          </button>
        </div>
      }
    </div>
  `,
})
export class AvisosComponent {
  protected readonly servicio = inject(NotificacionesService);

  protected estilo(tipo: string): string {
    switch (tipo) {
      case 'exito':
        return 'border-emerald-200 bg-emerald-50 text-emerald-900';
      case 'error':
        return 'border-red-200 bg-red-50 text-red-900';
      default:
        return 'border-slate-200 bg-white text-slate-800';
    }
  }
}
