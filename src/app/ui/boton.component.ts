import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type VarianteBoton = 'primario' | 'secundario' | 'peligro' | 'texto';
export type TamanoBoton = 'normal' | 'grande';

/**
 * Boton de la app (capa de DISEÑO: no sabe que hace la app, solo como se ve).
 *
 * Alto minimo de 44px: la app se usa en planta, muchas veces con guantes.
 */
@Component({
  selector: 'app-boton',
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      [type]="tipo()"
      [disabled]="deshabilitado() || cargando()"
      [class]="clases()"
    >
      @if (cargando()) {
        <span
          class="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
          aria-hidden="true"
        ></span>
      }
      <ng-content />
    </button>
  `,
})
export class BotonComponent {
  readonly variante = input<VarianteBoton>('primario');
  readonly tamano = input<TamanoBoton>('normal');
  readonly tipo = input<'button' | 'submit'>('button');
  readonly deshabilitado = input(false);
  readonly cargando = input(false);
  readonly anchoCompleto = input(false);

  protected readonly clases = computed(() => {
    const base =
      'inline-flex items-center justify-center gap-2 rounded-lg font-semibold transition ' +
      'disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 ' +
      'focus-visible:outline-offset-2';

    const porVariante: Record<VarianteBoton, string> = {
      primario: 'bg-marca-600 text-white shadow-sm hover:bg-marca-700 outline-marca-700',
      secundario:
        'border border-slate-300 bg-white text-slate-700 shadow-sm hover:bg-slate-50 outline-slate-500',
      peligro: 'bg-red-600 text-white shadow-sm hover:bg-red-700 outline-red-700',
      texto: 'text-marca-700 hover:bg-marca-50 outline-marca-600',
    };

    const porTamano: Record<TamanoBoton, string> = {
      normal: 'min-h-11 px-4 py-2.5 text-sm',
      grande: 'min-h-14 px-6 py-3 text-base',
    };

    return [
      base,
      porVariante[this.variante()],
      porTamano[this.tamano()],
      this.anchoCompleto() ? 'w-full' : '',
    ].join(' ');
  });
}
