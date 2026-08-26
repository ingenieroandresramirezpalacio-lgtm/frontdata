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
      <app-cargando texto="Cargando estación de saborizado…" />
    } @else if (detalle(); as datos) {
      <div class="mx-auto max-w-3xl space-y-6">
        <header>
          <a routerLink="/saborizado" class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition">
            <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
            Volver a órdenes de saborizado
          </a>
          <h1 class="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">
            {{ editandoId() ? 'Corregir Recepción de Saborizado' : 'Registro de Recepción & Pesaje' }}
          </h1>
          <p class="mt-1 text-sm font-semibold text-slate-600">
            Orden <span class="font-mono text-slate-900">#{{ datos.orden.numero_orden }}</span> · {{ datos.orden.producto.nombre_comercial }} · <span class="text-marca-700 font-bold">{{ datos.orden.horno.nombre }}</span>
          </p>
        </header>

        <app-tarjeta>
          <form [formGroup]="formulario" (ngSubmit)="guardar()" class="space-y-6">
            <div class="grid gap-5 sm:grid-cols-2">
              <div>
                <label class="etiqueta" for="hora_inicio">Hora de Inicio</label>
                <input id="hora_inicio" type="time" class="campo" formControlName="hora_inicio" />
                <p class="ayuda">La hora detecta automáticamente el turno operativo.</p>
              </div>
              <div>
                <label class="etiqueta" for="hora_fin">Hora de Fin</label>
                <input id="hora_fin" type="time" class="campo" formControlName="hora_fin" />
              </div>
              <div>
                <label class="etiqueta" for="sabor">Sabor Aplicado</label>
                <select id="sabor" class="campo" formControlName="sabor_id">
                  <option [ngValue]="null" disabled>Selecciona el sabor…</option>
                  @for (sabor of sabores(); track sabor.id) {
                    <option [ngValue]="sabor.id">{{ sabor.nombre }}</option>
                  }
                </select>
                @if (sabores().length === 0) {
                  <p class="ayuda text-amber-700 font-semibold">
                    ⚠️ No hay sabores activos en catálogos.
                  </p>
                }
              </div>
              <div>
                <label class="etiqueta" for="cantidad_sabor">Cantidad de Sabor Usado (kg)</label>
                <input
                  id="cantidad_sabor"
                  type="number"
                  inputmode="decimal"
                  step="0.01"
                  min="0.01"
                  placeholder="Ej. 12.50"
                  class="campo"
                  formControlName="cantidad_sabor_kg"
                />
              </div>
            </div>

            <!-- Canastillas Pesadas -->
            <div class="rounded-2xl border border-slate-200 bg-slate-50/70 p-5 space-y-4">
              <div class="flex items-center justify-between">
                <div>
                  <h3 class="text-xs font-extrabold text-slate-900 uppercase tracking-wider">
                    Canastillas de Papa Frita Pesadas
                  </h3>
                  <p class="mt-0.5 text-xs text-slate-500 font-medium">
                    Ingresa el peso neto exacto de cada canastilla recibida del horno.
                  </p>
                </div>
                <span class="rounded-full bg-slate-200/80 px-2.5 py-0.5 font-mono text-xs font-bold text-slate-700">
                  {{ pesos.length }} canastilla(s)
                </span>
              </div>

              <div class="space-y-2.5" formArrayName="pesos">
                @for (control of pesos.controls; track $index) {
                  <div class="flex items-center gap-3 rounded-xl bg-white p-2.5 border border-slate-200 shadow-2xs">
                    <span class="w-28 shrink-0 pl-1 font-mono text-xs font-bold text-slate-700">
                      Canastilla #{{ $index + 1 }}
                    </span>
                    <input
                      type="number"
                      inputmode="decimal"
                      step="0.01"
                      min="0.01"
                      placeholder="0.00"
                      class="campo flex-1 font-mono font-bold text-slate-900"
                      [formControlName]="$index"
                      [attr.aria-label]="'Peso de la canastilla ' + ($index + 1)"
                    />
                    <span class="text-xs font-bold text-slate-500 pr-1">kg</span>
                    <button
                      type="button"
                      class="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 font-bold text-slate-500 hover:border-red-300 hover:bg-red-50 hover:text-red-600 disabled:opacity-30 transition"
                      (click)="quitarCanastilla($index)"
                      [disabled]="pesos.length === 1"
                      aria-label="Quitar canastilla"
                    >
                      <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                    </button>
                  </div>
                }
              </div>

              <div class="mt-4 flex flex-wrap items-center justify-between gap-4 pt-3 border-t border-slate-200/80">
                <app-boton variante="secundario" (click)="agregarCanastilla()">
                  + Agregar Canastilla
                </app-boton>
                <div class="rounded-xl bg-emerald-50 px-4 py-2 border border-emerald-200/80 text-right">
                  <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-800 block">Total Recibido</span>
                  <span class="font-mono text-lg font-black text-emerald-900">
                    {{ totalKg() | number: '1.0-2' }} <span class="text-xs font-semibold text-emerald-700">kg</span>
                  </span>
                </div>
              </div>
            </div>

            <div class="flex flex-wrap items-center gap-3 pt-2">
              <app-boton tipo="submit" variante="primario" tamano="grande" [cargando]="enviando()">
                {{ editandoId() ? 'Guardar Corrección' : 'Registrar Recepción' }}
              </app-boton>
              @if (editandoId()) {
                <app-boton variante="secundario" (click)="cancelarEdicion()">
                  Cancelar Corrección
                </app-boton>
              }
            </div>
          </form>
        </app-tarjeta>

        <app-tarjeta titulo="Recepciones Registradas en esta Orden" [sinRelleno]="true">
          @if (datos.recepciones.length === 0) {
            <p class="px-5 py-8 text-center text-sm text-slate-400">Todavía no hay recepciones registradas.</p>
          } @else {
            <ul class="divide-y divide-slate-100">
              @for (recepcion of datos.recepciones; track recepcion.id) {
                <li class="flex flex-wrap items-center justify-between gap-3 px-5 py-4 hover:bg-slate-50/70 transition">
                  <div>
                    <div class="flex items-center gap-2">
                      <span class="font-mono text-xs font-bold text-slate-700">
                        {{ recepcion.hora_inicio | date: 'HH:mm' }} – {{ recepcion.hora_fin | date: 'HH:mm' }}
                      </span>
                      <span class="inline-flex items-center rounded-md bg-amber-50 px-2 py-0.5 text-xs font-bold text-amber-800 border border-amber-200/60">
                        {{ recepcion.sabor.nombre }}
                      </span>
                    </div>
                    <p class="mt-1 text-xs text-slate-500 font-medium">
                      <span class="font-bold text-slate-800">{{ recepcion.canastillas.length }} canastillas</span> ·
                      <span class="font-mono font-bold text-emerald-700">{{ recepcion.kg_recibidos | number: '1.0-2' }} kg netos</span> ·
                      Operario: {{ recepcion.usuario.nombre_completo }}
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
