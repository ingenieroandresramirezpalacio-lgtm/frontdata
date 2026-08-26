import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Valores generales de la planta.
 *
 * El peso del bulto es imprescindible: sin el, el operario de horno no
 * puede guardar tandas (los kilos crudos salen de multiplicar bultos por
 * este peso).
 */
@Component({
  selector: 'app-configuracion',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, TarjetaComponent, BotonComponent, CargandoComponent],
  template: `
    <div class="mx-auto max-w-2xl space-y-6">
      <header>
        <a routerLink="/catalogos" class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Volver a catálogos
        </a>
        <h1 class="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Configuración General de Planta</h1>
        <p class="mt-1 text-sm text-slate-500 font-medium">Constantes de conversión y pesos estándar para cálculos de producción.</p>
      </header>

      @if (cargando()) {
        <app-cargando texto="Cargando configuración vigente…" />
      } @else {
        <app-tarjeta>
          <form [formGroup]="formulario" (ngSubmit)="guardar()" class="space-y-6">
            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
              <label class="etiqueta" for="bulto">Peso Estándar del Bulto de Papa Cruda (kg)</label>
              <div class="flex items-center gap-3">
                <input
                  id="bulto"
                  type="number"
                  inputmode="decimal"
                  step="0.01"
                  min="0.01"
                  placeholder="Ej. 50.00"
                  class="campo flex-1 font-mono font-bold text-slate-900 bg-white"
                  formControlName="peso_estandar_bulto_kg"
                />
                <span class="rounded-xl bg-slate-200 px-3.5 py-2.5 font-mono text-xs font-bold text-slate-700">kg/bulto</span>
              </div>
              <p class="text-xs text-slate-500 font-medium leading-relaxed">
                ℹ️ Con este valor se calculan automáticamente los kilos crudos de cada tanda. Modificarlo no altera registros históricos: cada tanda conserva el peso que estuvo vigente.
              </p>
            </div>

            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-3">
              <label class="etiqueta" for="canastilla">
                Peso Estándar de Canastilla (kg) — Valor General
              </label>
              <div class="flex items-center gap-3">
                <input
                  id="canastilla"
                  type="number"
                  inputmode="decimal"
                  step="0.01"
                  min="0.01"
                  placeholder="Ej. 10.00"
                  class="campo flex-1 font-mono font-bold text-slate-900 bg-white"
                  formControlName="peso_estandar_canastilla_kg"
                />
                <span class="rounded-xl bg-slate-200 px-3.5 py-2.5 font-mono text-xs font-bold text-slate-700">kg/canastilla</span>
              </div>
              <p class="text-xs text-slate-500 font-medium leading-relaxed">
                ℹ️ Se usa como respaldo cuando un producto no tiene su propio peso específico asignado.
              </p>
            </div>

            <div class="pt-2">
              <app-boton tipo="submit" variante="primario" tamano="grande" [cargando]="enviando()">
                Guardar Configuración
              </app-boton>
            </div>
          </form>
        </app-tarjeta>
      }
    </div>
  `,
})
export class ConfiguracionPage {
  private readonly fb = inject(FormBuilder);
  private readonly catalogos = inject(CatalogosService);
  private readonly avisos = inject(NotificacionesService);

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);

  protected readonly formulario = this.fb.group({
    peso_estandar_bulto_kg: this.fb.control<number | null>(null),
    peso_estandar_canastilla_kg: this.fb.control<number | null>(null),
  });

  constructor() {
    this.catalogos.verConfiguracion().subscribe({
      next: (configuracion) => {
        this.formulario.setValue({
          peso_estandar_bulto_kg: configuracion.peso_estandar_bulto_kg
            ? Number(configuracion.peso_estandar_bulto_kg)
            : null,
          peso_estandar_canastilla_kg: configuracion.peso_estandar_canastilla_kg
            ? Number(configuracion.peso_estandar_canastilla_kg)
            : null,
        });
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected guardar(): void {
    const valores = this.formulario.getRawValue();
    this.enviando.set(true);
    this.catalogos
      .guardarConfiguracion({
        peso_estandar_bulto_kg: valores.peso_estandar_bulto_kg
          ? Number(valores.peso_estandar_bulto_kg)
          : null,
        peso_estandar_canastilla_kg: valores.peso_estandar_canastilla_kg
          ? Number(valores.peso_estandar_canastilla_kg)
          : null,
      })
      .subscribe({
        next: () => {
          this.enviando.set(false);
          this.avisos.exito('Configuración guardada.');
        },
        error: () => this.enviando.set(false),
      });
  }
}
