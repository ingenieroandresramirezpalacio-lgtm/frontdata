import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/** Mensaje para cuando una lista no tiene nada que mostrar todavia. */
@Component({
  selector: 'app-estado-vacio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="px-6 py-12 text-center">
      <p class="text-base font-semibold text-slate-600">{{ titulo() }}</p>
      @if (descripcion()) {
        <p class="mx-auto mt-1 max-w-md text-sm text-slate-500">{{ descripcion() }}</p>
      }
      <div class="mt-4 flex justify-center">
        <ng-content />
      </div>
    </div>
  `,
})
export class EstadoVacioComponent {
  readonly titulo = input.required<string>();
  readonly descripcion = input('');
}
