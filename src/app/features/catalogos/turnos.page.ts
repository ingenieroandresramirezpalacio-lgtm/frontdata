import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';

import type { Turno, TurnoGuardar } from '../../core/modelos/catalogos.model';
import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { ConfirmarComponent } from '../../ui/confirmar.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Turnos de la planta.
 *
 * No se pregunta si el turno cruza la medianoche: la app lo deduce sola
 * cuando la hora de fin es menor que la de inicio (turno nocturno).
 */
@Component({
  selector: 'app-turnos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    TarjetaComponent,
    BotonComponent,
    CargandoComponent,
    ConfirmarComponent,
  ],
  template: `
    <div class="mx-auto max-w-3xl space-y-6">
      <header>
        <a routerLink="/catalogos" class="text-sm font-semibold text-marca-700 hover:underline"
          >← Volver a catálogos</a
        >
        <h1 class="mt-2 text-2xl font-bold text-slate-800">Turnos</h1>
        <p class="mt-1 text-slate-500">
          Con estos horarios la app detecta sola a qué turno pertenece cada recepción.
        </p>
      </header>

      <app-tarjeta [titulo]="editando() ? 'Corregir turno' : 'Agregar turno'">
        <form [formGroup]="formulario" (ngSubmit)="guardar()" class="grid gap-4 sm:grid-cols-2">
          <div class="sm:col-span-2">
            <label class="etiqueta" for="nombre">Nombre</label>
            <input
              id="nombre"
              type="text"
              class="campo"
              formControlName="nombre"
              placeholder="Turno 1 (6:00 AM - 2:00 PM)"
            />
          </div>
          <div>
            <label class="etiqueta" for="inicio">Hora de inicio</label>
            <input id="inicio" type="time" class="campo" formControlName="hora_inicio" />
          </div>
          <div>
            <label class="etiqueta" for="fin">Hora de fin</label>
            <input id="fin" type="time" class="campo" formControlName="hora_fin" />
          </div>
          <label class="flex items-center gap-2 text-sm font-medium">
            <input type="checkbox" formControlName="activo" class="h-4 w-4" />
            Activo
          </label>
          <div class="flex flex-wrap gap-3 sm:col-span-2">
            <app-boton tipo="submit" [cargando]="enviando()">
              {{ editando() ? 'Guardar' : 'Agregar' }}
            </app-boton>
            @if (editando()) {
              <app-boton variante="secundario" (click)="cancelarEdicion()">Cancelar</app-boton>
            }
          </div>
        </form>
      </app-tarjeta>

      <app-tarjeta [sinRelleno]="true">
        @if (cargando()) {
          <app-cargando />
        } @else {
          <table class="tabla">
            <thead>
              <tr>
                <th>Turno</th>
                <th>Horario</th>
                <th>Estado</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (turno of turnos(); track turno.id) {
                <tr>
                  <td class="font-medium text-slate-800">{{ turno.nombre }}</td>
                  <td class="whitespace-nowrap">
                    {{ turno.hora_inicio }} – {{ turno.hora_fin }}
                    @if (turno.cruza_medianoche) {
                      <span class="block text-xs text-slate-400">cruza la medianoche</span>
                    }
                  </td>
                  <td>
                    @if (turno.activo) {
                      <span class="text-emerald-700">Activo</span>
                    } @else {
                      <span class="text-slate-400">Inactivo</span>
                    }
                  </td>
                  <td class="space-x-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      class="font-semibold text-marca-700 hover:underline"
                      (click)="editar(turno)"
                    >
                      Corregir
                    </button>
                    <button
                      type="button"
                      class="font-semibold text-red-600 hover:underline"
                      (click)="aEliminar.set(turno)"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="4" class="px-5 py-8 text-center text-slate-400">
                    No hay turnos configurados.
                  </td>
                </tr>
              }
            </tbody>
          </table>
        }
      </app-tarjeta>
    </div>

    <app-confirmar
      [abierto]="aEliminar() !== null"
      [titulo]="'¿Eliminar ' + (aEliminar()?.nombre ?? '') + '?'"
      mensaje="Solo se puede eliminar si ninguna orden ni recepción lo usa. Si ya tiene datos, desactívalo."
      textoConfirmar="Sí, eliminar"
      [peligroso]="true"
      (confirmado)="eliminar()"
      (cancelado)="aEliminar.set(null)"
    />
  `,
})
export class TurnosPage {
  private readonly fb = inject(FormBuilder);
  private readonly catalogos = inject(CatalogosService);
  private readonly avisos = inject(NotificacionesService);

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly turnos = signal<Turno[]>([]);
  protected readonly editando = signal<Turno | null>(null);
  protected readonly aEliminar = signal<Turno | null>(null);

  protected readonly formulario = this.fb.nonNullable.group({
    nombre: ['', Validators.required],
    hora_inicio: ['06:00', Validators.required],
    hora_fin: ['14:00', Validators.required],
    activo: [true],
  });

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.catalogos.listarTurnos().subscribe({
      next: (turnos) => {
        this.turnos.set(turnos);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected editar(turno: Turno): void {
    this.editando.set(turno);
    this.formulario.setValue({
      nombre: turno.nombre,
      // La API devuelve "06:00:00"; el input type=time espera "06:00".
      hora_inicio: turno.hora_inicio.slice(0, 5),
      hora_fin: turno.hora_fin.slice(0, 5),
      activo: turno.activo,
    });
  }

  protected cancelarEdicion(): void {
    this.editando.set(null);
    this.formulario.reset({ nombre: '', hora_inicio: '06:00', hora_fin: '14:00', activo: true });
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.getRawValue() as TurnoGuardar;
    const editando = this.editando();
    this.enviando.set(true);

    const peticion = editando
      ? this.catalogos.actualizarTurno(editando.id, datos)
      : this.catalogos.crearTurno(datos);

    peticion.subscribe({
      next: () => {
        this.enviando.set(false);
        this.avisos.exito(editando ? 'Turno actualizado.' : 'Turno agregado.');
        this.cancelarEdicion();
        this.cargar();
      },
      error: () => this.enviando.set(false),
    });
  }

  protected eliminar(): void {
    const turno = this.aEliminar();
    this.aEliminar.set(null);
    if (!turno) {
      return;
    }
    this.catalogos.eliminarTurno(turno.id).subscribe(() => {
      this.avisos.exito(`"${turno.nombre}" eliminado.`);
      this.cargar();
    });
  }
}
