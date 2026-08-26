import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, input, signal } from '@angular/core';
import { FormArray, FormBuilder, FormControl, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { ItemCatalogo } from '../../core/modelos/catalogos.model';
import { DetalleOrden, RecepcionGuardar } from '../../core/modelos/produccion.model';
import { AuthService } from '../../core/servicios/auth.service';
import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { OrdenesService } from '../../core/servicios/ordenes.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Registro de una recepcion de saborizado.
 *
 * Lo importante de esta pantalla: cada canastilla se pesa y se escribe
 * individualmente. Los kilos recibidos son la SUMA de esos pesos reales,
 * nunca un estimado. El turno lo detecta la app a partir de la hora.
 */
@Component({
  selector: 'app-saborizado-recepcion',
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
    @if (cargando()) {
      <app-cargando />
    } @else if (detalle(); as datos) {
      <div class="mx-auto max-w-3xl space-y-6">
        <header>
          <a routerLink="/saborizado" class="text-sm font-semibold text-marca-700 hover:underline"
            >← Volver</a
          >
          <h1 class="mt-2 text-2xl font-bold text-slate-800">
            {{ editandoId() ? 'Corregir recepción' : 'Registrar recepción' }}
          </h1>
          <p class="mt-1 text-slate-500">
            {{ datos.orden.numero_orden }} · {{ datos.orden.producto.nombre_comercial }}
          </p>
        </header>

        <app-tarjeta>
          <form [formGroup]="formulario" (ngSubmit)="guardar()" class="space-y-5">
            <div class="grid gap-5 sm:grid-cols-2">
              <div>
                <label class="etiqueta" for="hora_inicio">Hora de inicio</label>
                <input id="hora_inicio" type="time" class="campo" formControlName="hora_inicio" />
                <p class="ayuda">Con esta hora la app detecta el turno.</p>
              </div>
              <div>
                <label class="etiqueta" for="hora_fin">Hora de fin</label>
                <input id="hora_fin" type="time" class="campo" formControlName="hora_fin" />
              </div>
              <div>
                <label class="etiqueta" for="sabor">Sabor aplicado</label>
                <select id="sabor" class="campo" formControlName="sabor_id">
                  <option [ngValue]="null" disabled>Selecciona…</option>
                  @for (sabor of sabores(); track sabor.id) {
                    <option [ngValue]="sabor.id">{{ sabor.nombre }}</option>
                  }
                </select>
                @if (sabores().length === 0) {
                  <p class="ayuda text-amber-700">
                    No hay sabores activos. Pídele al Administrador que los cree en Catálogos.
                  </p>
                }
              </div>
              <div>
                <label class="etiqueta" for="cantidad_sabor">Sabor usado (kg)</label>
                <input
                  id="cantidad_sabor"
                  type="number"
                  inputmode="decimal"
                  step="0.01"
                  min="0.01"
                  class="campo"
                  formControlName="cantidad_sabor_kg"
                />
              </div>
            </div>

            <fieldset class="rounded-lg border border-slate-200 p-4">
              <legend class="px-1 text-sm font-semibold text-slate-700">
                Canastillas pesadas
              </legend>
              <p class="mb-3 text-sm text-slate-500">
                Escribe el peso REAL de cada canastilla, una por una.
              </p>

              <div class="space-y-2" formArrayName="pesos">
                @for (control of pesos.controls; track $index) {
                  <div class="flex items-center gap-3">
                    <span class="w-24 shrink-0 text-sm font-semibold text-slate-600">
                      Canastilla {{ $index + 1 }}
                    </span>
                    <input
                      type="number"
                      inputmode="decimal"
                      step="0.01"
                      min="0.01"
                      class="campo flex-1"
                      [formControlName]="$index"
                      [attr.aria-label]="'Peso de la canastilla ' + ($index + 1)"
                    />
                    <span class="text-sm text-slate-500">kg</span>
                    <button
                      type="button"
                      class="rounded-md border border-slate-300 px-2.5 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50"
                      (click)="quitarCanastilla($index)"
                      [disabled]="pesos.length === 1"
                      aria-label="Quitar canastilla"
                    >
                      ×
                    </button>
                  </div>
                }
              </div>

              <div class="mt-3 flex flex-wrap items-center justify-between gap-3">
                <app-boton variante="secundario" (click)="agregarCanastilla()">
                  + Agregar canastilla
                </app-boton>
                <p class="text-base font-bold text-slate-800">
                  Total recibido: {{ totalKg() | number: '1.0-2' }} kg
                </p>
              </div>
            </fieldset>

            <div class="flex flex-wrap gap-3">
              <app-boton tipo="submit" tamano="grande" [cargando]="enviando()">
                {{ editandoId() ? 'Guardar corrección' : 'Guardar recepción' }}
              </app-boton>
              @if (editandoId()) {
                <app-boton variante="secundario" (click)="cancelarEdicion()">
                  Cancelar corrección
                </app-boton>
              }
            </div>
          </form>
        </app-tarjeta>

        <app-tarjeta titulo="Recepciones ya registradas" [sinRelleno]="true">
          @if (datos.recepciones.length === 0) {
            <p class="px-5 py-8 text-center text-sm text-slate-400">Ninguna todavía.</p>
          } @else {
            <ul class="divide-y divide-slate-100">
              @for (recepcion of datos.recepciones; track recepcion.id) {
                <li class="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                  <div>
                    <p class="font-semibold text-slate-800">
                      {{ recepcion.hora_inicio | date: 'HH:mm' }} –
                      {{ recepcion.hora_fin | date: 'HH:mm' }} · {{ recepcion.sabor.nombre }}
                    </p>
                    <p class="text-sm text-slate-500">
                      {{ recepcion.canastillas.length }} canastillas ·
                      {{ recepcion.kg_recibidos | number: '1.0-2' }} kg ·
                      {{ recepcion.usuario.nombre_completo }}
                    </p>
                  </div>
                  @if (puedeEditar(recepcion.usuario.id)) {
                    <app-boton variante="secundario" (click)="editar(recepcion.id)">
                      Corregir
                    </app-boton>
                  }
                </li>
              }
            </ul>
          }
        </app-tarjeta>
      </div>
    }
  `,
})
export class SaborizadoRecepcionPage {
  readonly id = input.required<string>();

  private readonly fb = inject(FormBuilder);
  private readonly ordenes = inject(OrdenesService);
  private readonly catalogos = inject(CatalogosService);
  private readonly avisos = inject(NotificacionesService);
  private readonly auth = inject(AuthService);

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly detalle = signal<DetalleOrden | null>(null);
  protected readonly sabores = signal<ItemCatalogo[]>([]);
  protected readonly editandoId = signal<number | null>(null);

  protected readonly formulario = this.fb.group({
    hora_inicio: this.fb.nonNullable.control('', Validators.required),
    hora_fin: this.fb.nonNullable.control('', Validators.required),
    sabor_id: this.fb.control<number | null>(null, Validators.required),
    cantidad_sabor_kg: this.fb.control<number | null>(null, [
      Validators.required,
      Validators.min(0.01),
    ]),
    pesos: this.fb.array<FormControl<number | null>>([this.nuevoPeso()]),
  });

  private readonly valores = signal(this.formulario.getRawValue());

  protected readonly totalKg = computed(() =>
    (this.valores().pesos ?? []).reduce((suma: number, peso) => suma + Number(peso ?? 0), 0),
  );

  get pesos(): FormArray<FormControl<number | null>> {
    return this.formulario.controls.pesos;
  }

  constructor() {
    this.formulario.valueChanges.subscribe(() => this.valores.set(this.formulario.getRawValue()));
    queueMicrotask(() => this.cargar());
  }

  private nuevoPeso(valor: number | null = null): FormControl<number | null> {
    return this.fb.control<number | null>(valor);
  }

  private cargar(): void {
    forkJoin({
      detalle: this.ordenes.detalle(Number(this.id())),
      sabores: this.catalogos.listarSabores(true),
    }).subscribe({
      next: ({ detalle, sabores }) => {
        this.detalle.set(detalle);
        this.sabores.set(sabores);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected agregarCanastilla(): void {
    this.pesos.push(this.nuevoPeso());
  }

  protected quitarCanastilla(indice: number): void {
    if (this.pesos.length > 1) {
      this.pesos.removeAt(indice);
    }
  }

  protected puedeEditar(usuarioId: number): boolean {
    return this.auth.esAdmin() || usuarioId === this.auth.usuario()?.id;
  }

  protected editar(recepcionId: number): void {
    const recepcion = this.detalle()?.recepciones.find((r) => r.id === recepcionId);
    if (!recepcion) {
      return;
    }
    this.editandoId.set(recepcionId);
    this.pesos.clear();
    for (const canastilla of recepcion.canastillas) {
      this.pesos.push(this.nuevoPeso(Number(canastilla.peso_kg)));
    }
    if (this.pesos.length === 0) {
      this.pesos.push(this.nuevoPeso());
    }
    this.formulario.patchValue({
      hora_inicio: this.soloHora(recepcion.hora_inicio),
      hora_fin: this.soloHora(recepcion.hora_fin),
      sabor_id: recepcion.sabor.id,
      cantidad_sabor_kg: Number(recepcion.cantidad_sabor_kg),
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  protected cancelarEdicion(): void {
    this.editandoId.set(null);
    this.formulario.reset();
    this.pesos.clear();
    this.pesos.push(this.nuevoPeso());
  }

  protected guardar(): void {
    const pesosValidos = this.pesos.controls
      .map((control) => Number(control.value))
      .filter((peso) => peso > 0);

    if (this.formulario.invalid || pesosValidos.length === 0) {
      this.formulario.markAllAsTouched();
      this.avisos.error('Faltan datos: revisa el sabor, las horas y el peso de las canastillas.');
      return;
    }

    const valores = this.formulario.getRawValue();
    const datos: RecepcionGuardar = {
      hora_inicio: valores.hora_inicio,
      hora_fin: valores.hora_fin,
      sabor_id: valores.sabor_id!,
      cantidad_sabor_kg: Number(valores.cantidad_sabor_kg),
      pesos_canastillas: pesosValidos,
    };

    this.enviando.set(true);
    const ordenId = Number(this.id());
    const editando = this.editandoId();
    const peticion = editando
      ? this.ordenes.actualizarRecepcion(ordenId, editando, datos)
      : this.ordenes.crearRecepcion(ordenId, datos);

    peticion.subscribe({
      next: (recepcion) => {
        this.enviando.set(false);
        this.avisos.exito(
          `${editando ? 'Recepción corregida' : 'Recepción registrada'}: ${recepcion.kg_recibidos} kg.`,
        );
        this.cancelarEdicion();
        this.cargar();
      },
      error: () => this.enviando.set(false),
    });
  }

  private soloHora(fechaIso: string): string {
    const fecha = new Date(fechaIso);
    return `${String(fecha.getHours()).padStart(2, '0')}:${String(fecha.getMinutes()).padStart(2, '0')}`;
  }
}
