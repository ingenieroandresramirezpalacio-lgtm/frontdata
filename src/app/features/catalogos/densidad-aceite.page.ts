import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import type { DensidadVigente, Horno, MuestraDensidad } from '../../core/modelos/catalogos.model';
import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Muestreos de densidad del aceite.
 *
 * La densidad no es fija: cambia por horno (cada uno usa un aceite
 * distinto) y de un dia a otro. Cada tanda de horno usa la muestra mas
 * reciente de ese horno con fecha igual o anterior a la de la orden.
 */
@Component({
  selector: 'app-densidad-aceite',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DatePipe,
    DecimalPipe,
    TarjetaComponent,
    BotonComponent,
    CargandoComponent,
  ],
  template: `
    <div class="mx-auto max-w-3xl space-y-6">
      <header>
        <a routerLink="/catalogos" class="text-sm font-semibold text-marca-700 hover:underline"
          >← Volver a catálogos</a
        >
        <h1 class="mt-2 text-2xl font-bold text-slate-800">Densidad del aceite</h1>
        <p class="mt-1 text-slate-500">
          Sin una muestra cargada, las tandas se guardan igual, pero los kilos de aceite quedan sin
          calcular.
        </p>
      </header>

      <app-tarjeta titulo="Densidad vigente por horno" [sinRelleno]="true">
        @if (cargando()) {
          <app-cargando />
        } @else {
          <table class="tabla">
            <thead>
              <tr>
                <th>Horno</th>
                <th>Densidad (kg/L)</th>
                <th>Última muestra</th>
              </tr>
            </thead>
            <tbody>
              @for (vigente of vigentes(); track vigente.horno_id) {
                <tr>
                  <td class="font-medium text-slate-800">{{ vigente.horno_nombre }}</td>
                  <td class="tabular-nums">
                    @if (vigente.densidad_kg_por_litro !== null) {
                      {{ vigente.densidad_kg_por_litro | number: '1.0-4' }}
                    } @else {
                      <span class="text-amber-700">Sin muestras</span>
                    }
                  </td>
                  <td>{{ vigente.fecha ? (vigente.fecha | date: 'dd/MM/yyyy') : '—' }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </app-tarjeta>

      <app-tarjeta titulo="Registrar una muestra">
        <form [formGroup]="formulario" (ngSubmit)="guardar()" class="grid gap-4 sm:grid-cols-3">
          <div>
            <label class="etiqueta" for="horno">Horno</label>
            <select id="horno" class="campo" formControlName="horno_id">
              <option [ngValue]="null" disabled>Selecciona…</option>
              @for (horno of hornos(); track horno.id) {
                <option [ngValue]="horno.id">{{ horno.nombre }}</option>
              }
            </select>
          </div>
          <div>
            <label class="etiqueta" for="fecha">Fecha de la muestra</label>
            <input id="fecha" type="date" class="campo" formControlName="fecha" />
          </div>
          <div>
            <label class="etiqueta" for="densidad">Densidad (kg/L)</label>
            <input
              id="densidad"
              type="number"
              inputmode="decimal"
              step="0.0001"
              min="0.0001"
              max="2"
              class="campo"
              formControlName="densidad_kg_por_litro"
            />
          </div>
          <div class="sm:col-span-3">
            <app-boton tipo="submit" [cargando]="enviando()">Guardar muestra</app-boton>
          </div>
        </form>
      </app-tarjeta>

      <app-tarjeta titulo="Historial de muestras" [sinRelleno]="true">
        @if (muestras().length === 0) {
          <p class="px-5 py-8 text-center text-sm text-slate-400">Todavía no hay muestras.</p>
        } @else {
          <table class="tabla">
            <thead>
              <tr>
                <th>Fecha</th>
                <th>Horno</th>
                <th>Densidad (kg/L)</th>
              </tr>
            </thead>
            <tbody>
              @for (muestra of muestras(); track muestra.id) {
                <tr>
                  <td>{{ muestra.fecha | date: 'dd/MM/yyyy' }}</td>
                  <td>{{ nombreHorno(muestra.horno_id) }}</td>
                  <td class="tabular-nums">{{ muestra.densidad_kg_por_litro | number: '1.0-4' }}</td>
                </tr>
              }
            </tbody>
          </table>
        }
      </app-tarjeta>
    </div>
  `,
})
export class DensidadAceitePage {
  private readonly fb = inject(FormBuilder);
  private readonly catalogos = inject(CatalogosService);
  private readonly avisos = inject(NotificacionesService);

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly hornos = signal<Horno[]>([]);
  protected readonly vigentes = signal<DensidadVigente[]>([]);
  protected readonly muestras = signal<MuestraDensidad[]>([]);

  protected readonly formulario = this.fb.group({
    horno_id: this.fb.control<number | null>(null, Validators.required),
    fecha: this.fb.nonNullable.control(new Date().toISOString().slice(0, 10), Validators.required),
    densidad_kg_por_litro: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0.0001),
    ]),
  });

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    forkJoin({
      hornos: this.catalogos.listarHornos(),
      vigentes: this.catalogos.densidadesVigentes(),
      muestras: this.catalogos.listarMuestrasDensidad(),
    }).subscribe({
      next: ({ hornos, vigentes, muestras }) => {
        this.hornos.set(hornos);
        this.vigentes.set(vigentes);
        this.muestras.set(muestras);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected nombreHorno(hornoId: number): string {
    return this.hornos().find((horno) => horno.id === hornoId)?.nombre ?? '—';
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    this.enviando.set(true);
    this.catalogos
      .registrarMuestraDensidad({
        horno_id: valores.horno_id!,
        fecha: valores.fecha,
        densidad_kg_por_litro: Number(valores.densidad_kg_por_litro),
      })
      .subscribe({
        next: () => {
          this.enviando.set(false);
          this.avisos.exito('Muestra registrada.');
          this.formulario.controls.densidad_kg_por_litro.reset();
          this.cargar();
        },
        error: () => this.enviando.set(false),
      });
  }
}
