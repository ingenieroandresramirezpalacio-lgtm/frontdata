import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';

import { BotonComponent } from './boton.component';

/**
 * Ventana de confirmacion para acciones que no se pueden deshacer
 * facilmente (eliminar una orden, cancelarla...).
 *
 * Solo avisa y emite el resultado: quien decide que hacer es la pantalla.
 */
@Component({
  selector: 'app-confirmar',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [BotonComponent],
  template: `
    @if (abierto()) {
      <div
        class="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
        role="dialog"
        aria-modal="true"
      >
        <div class="w-full max-w-md rounded-xl bg-white p-6 shadow-xl">
          <h2 class="text-lg font-bold text-slate-800">{{ titulo() }}</h2>
          <p class="mt-2 text-sm text-slate-600">{{ mensaje() }}</p>
          <div class="mt-6 flex justify-end gap-2">
            <app-boton variante="secundario" (click)="cancelado.emit()">
              {{ textoCancelar() }}
            </app-boton>
            <app-boton [variante]="peligroso() ? 'peligro' : 'primario'" (click)="confirmado.emit()">
              {{ textoConfirmar() }}
            </app-boton>
          </div>
        </div>
      </div>
    }
  `,
})
export class ConfirmarComponent {
  readonly abierto = input(false);
  readonly titulo = input('¿Confirmas?');
  readonly mensaje = input('');
  readonly textoConfirmar = input('Sí, continuar');
  readonly textoCancelar = input('Cancelar');
  readonly peligroso = input(false);

  readonly confirmado = output<void>();
  readonly cancelado = output<void>();
}
