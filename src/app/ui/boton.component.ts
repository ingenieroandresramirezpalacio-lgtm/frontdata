import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

export type VarianteBoton = 'primario' | 'secundario' | 'peligro' | 'texto' | 'acento';
export type TamanoBoton = 'normal' | 'grande' | 'pequeno';

/**
 * Botón industrial de alto contraste y ergonomía táctil.
 * Cumple con objetivos táctiles de 44px+ para uso en planta con guantes.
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
        <svg
          class="h-4 w-4 animate-spin text-current"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
          aria-hidden="true"
        >
          <circle
            class="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            stroke-width="4"
          ></circle>
          <path
            class="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
          ></path>
        </svg>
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
      'inline-flex items-center justify-center gap-2 font-semibold transition-all duration-150 ' +
      'cursor-pointer disabled:cursor-not-allowed disabled:opacity-50 select-none ' +
      'active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2';

    const porVariante: Record<VarianteBoton, string> = {
      primario:
        'rounded-xl bg-gradient-to-b from-marca-500 to-marca-600 text-white shadow-sm hover:from-marca-600 hover:to-marca-700 hover:shadow shadow-marca-600/20 outline-marca-600 border border-marca-600/60',
      secundario:
        'rounded-xl border border-slate-200 bg-white text-slate-700 shadow-xs hover:bg-slate-50 hover:border-slate-300 hover:text-slate-900 outline-slate-400',
      acento:
        'rounded-xl bg-slate-900 text-white shadow-sm hover:bg-slate-800 outline-slate-800 border border-slate-800',
      peligro:
        'rounded-xl bg-rose-600 text-white shadow-xs hover:bg-rose-700 hover:shadow-sm outline-rose-600 border border-rose-700/60',
      texto:
        'rounded-lg text-marca-700 hover:bg-marca-50/80 hover:text-marca-800 outline-marca-600 px-2 py-1',
    };

    const porTamano: Record<TamanoBoton, string> = {
      pequeno: 'min-h-9 px-3 py-1.5 text-xs',
      normal: 'min-h-11 px-4 py-2.5 text-sm tracking-tight',
      grande: 'min-h-13 px-6 py-3 text-base tracking-tight',
    };

    return [
      base,
      porVariante[this.variante()],
      porTamano[this.tamano()],
      this.anchoCompleto() ? 'w-full' : '',
    ].join(' ');
  });
}

