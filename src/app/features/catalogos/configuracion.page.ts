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
        <a routerLink="/catalogos" class="text-sm font-semibold text-marca-700 hover:underline"
          >← Volver a catálogos</a
        >
        <h1 class="mt-2 text-2xl font-bold text-slate-800">Configuración de la planta</h1>
      </header>

      @if (cargando()) {
        <app-cargando />
      } @else {
        <app-tarjeta>
          <form [formGroup]="formulario" (ngSubmit)="guardar()" class="space-y-5">
            <div>
              <label class="etiqueta" for="bulto">Peso estándar del bulto de papa cruda (kg)</label>
              <input
                id="bulto"
                type="number"
                inputmode="decimal"
                step="0.01"
                min="0.01"
                class="campo"
                formControlName="peso_estandar_bulto_kg"
              />
              <p class="ayuda">
                Con este valor se calculan los kilos crudos de cada tanda. Cambiarlo NO altera las
                tandas ya registradas: cada una guardó el peso que estaba vigente ese día.
              </p>
            </div>

            <div>
              <label class="etiqueta" for="canastilla">
                Peso estándar de canastilla (kg) — valor general
              </label>
              <input
                id="canastilla"
                type="number"
                inputmode="decimal"
                step="0.01"
                min="0.01"
                class="campo"
                formControlName="peso_estandar_canastilla_kg"
              />
              <p class="ayuda">
                Se usa solo cuando un producto no tiene su propio peso por canastilla, y solo para
                convertir órdenes pedidas en canastillas. El peso real siempre se pesa en saborizado.
              </p>
            </div>

            <app-boton tipo="submit" [cargando]="enviando()">Guardar configuración</app-boton>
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
