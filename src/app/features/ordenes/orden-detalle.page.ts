import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, input, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { DetalleOrden } from '../../core/modelos/produccion.model';
import { AuthService } from '../../core/servicios/auth.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { OrdenesService } from '../../core/servicios/ordenes.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { ConfirmarComponent } from '../../ui/confirmar.component';
import { EtiquetaEstadoComponent } from '../../ui/etiqueta-estado.component';
import { IndicadorComponent } from '../../ui/indicador.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Detalle de una orden: sus datos, el avance, las tandas de horno y las
 * recepciones de saborizado, mas las acciones segun el estado.
 */
@Component({
  selector: 'app-orden-detalle',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    TarjetaComponent,
    BotonComponent,
    CargandoComponent,
    ConfirmarComponent,
    EtiquetaEstadoComponent,
    IndicadorComponent,
  ],
  template: `
    @if (cargando()) {
      <app-cargando />
    } @else if (detalle(); as datos) {
      <div class="space-y-6">
        <header class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <a routerLink="/ordenes" class="text-sm font-semibold text-marca-700 hover:underline"
              >← Volver a órdenes</a
            >
            <h1 class="mt-2 flex flex-wrap items-center gap-3 text-2xl font-bold text-slate-800">
              {{ datos.orden.numero_orden }}
              <app-etiqueta-estado
                [estado]="datos.orden.estado"
                [texto]="datos.orden.estado_etiqueta"
              />
              @if (datos.orden.destino === 'exportacion') {
                <app-etiqueta-estado estado="exportacion" texto="Exportación" />
              }
            </h1>
            <p class="mt-1 text-slate-500">
              {{ datos.orden.producto.nombre_comercial }} · {{ datos.orden.categoria.nombre }} ·
              {{ datos.orden.horno.nombre }}
            </p>
          </div>

          @if (puedeGestionar()) {
            <div class="flex flex-wrap gap-2">
              @if (datos.orden.estado === 'pendiente') {
                <app-boton (click)="iniciar()">Iniciar producción</app-boton>
              }
              @if (datos.orden.estado === 'en_produccion') {
                <app-boton (click)="finalizar()">Finalizar</app-boton>
              }
              @if (datos.orden.estado === 'pendiente' || datos.orden.estado === 'en_produccion') {
                <a [routerLink]="['/ordenes', datos.orden.id, 'editar']">
                  <app-boton variante="secundario">Corregir</app-boton>
                </a>
                <app-boton variante="secundario" (click)="confirmacion.set('cancelar')">
                  Cancelar orden
                </app-boton>
              }
              @if (auth.esAdmin()) {
                <app-boton variante="peligro" (click)="confirmacion.set('eliminar')">
                  Eliminar
                </app-boton>
              }
            </div>
          }
        </header>

        <!-- Avance -->
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <app-indicador
            nombre="Programado"
            [valor]="datos.orden.cantidad_programada"
            unidad="kg"
          />
          <app-indicador nombre="Papa frita recibida" [valor]="datos.totales.kg_papa_frita" unidad="kg" />
          <app-indicador nombre="Papa cruda" [valor]="datos.totales.kg_crudos" unidad="kg" />
          <app-indicador
            nombre="Avance"
            [valor]="datos.totales.avance_porcentaje"
            unidad="%"
            faltante="Aún no hay recepciones"
          />
        </div>

        <!-- Datos de la orden -->
        <app-tarjeta titulo="Datos de la orden">
          <dl class="grid gap-4 text-sm sm:grid-cols-3">
            <div>
              <dt class="text-slate-500">Fecha</dt>
              <dd class="font-semibold">{{ datos.orden.fecha | date: 'dd/MM/yyyy' }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Turno</dt>
              <dd class="font-semibold">{{ datos.orden.turno.nombre }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Supervisor</dt>
              <dd class="font-semibold">{{ datos.orden.supervisor.nombre_completo }}</dd>
            </div>
            <div>
              <dt class="text-slate-500">Cantidad pedida</dt>
              <dd class="font-semibold">
                @if (datos.orden.unidad_solicitada === 'canastillas') {
                  {{ datos.orden.cantidad_canastillas_solicitadas | number: '1.0-2' }} canastillas
                  ({{ datos.orden.cantidad_programada | number: '1.0-2' }} kg)
                } @else {
                  {{ datos.orden.cantidad_programada | number: '1.0-2' }} kg
                }
              </dd>
            </div>
            <div>
              <dt class="text-slate-500">Inicio</dt>
              <dd class="font-semibold">
                {{ datos.orden.hora_inicio ? (datos.orden.hora_inicio | date: 'dd/MM/yyyy HH:mm') : '—' }}
              </dd>
            </div>
            <div>
              <dt class="text-slate-500">Fin</dt>
              <dd class="font-semibold">
                {{ datos.orden.hora_fin ? (datos.orden.hora_fin | date: 'dd/MM/yyyy HH:mm') : '—' }}
              </dd>
            </div>
          </dl>
        </app-tarjeta>

        <!-- Tandas de horno -->
        <app-tarjeta
          titulo="Tandas de horno"
          [subtitulo]="datos.registros_horno.length + ' registro(s)'"
          [sinRelleno]="true"
        >
          @if (datos.registros_horno.length === 0) {
            <p class="px-5 py-8 text-center text-sm text-slate-400">
              Todavía no hay tandas registradas.
            </p>
          } @else {
            <div class="overflow-x-auto">
              <table class="tabla">
                <thead>
                  <tr>
                    <th>Horario</th>
                    <th>Bultos</th>
                    <th>Kg crudos</th>
                    <th>Aceite</th>
                    <th>Temp.</th>
                    <th>Desperdicio</th>
                    <th>Operario</th>
                  </tr>
                </thead>
                <tbody>
                  @for (registro of datos.registros_horno; track registro.id) {
                    <tr>
                      <td class="whitespace-nowrap">
                        {{ registro.hora_inicio | date: 'HH:mm' }} –
                        {{ registro.hora_fin | date: 'HH:mm' }}
                      </td>
                      <td class="tabular-nums">{{ registro.cantidad_bultos | number: '1.0-2' }}</td>
                      <td class="tabular-nums">
                        {{ registro.kg_crudos_calculados | number: '1.0-2' }}
                      </td>
                      <td class="tabular-nums">
                        @if (registro.kg_aceite_consumido !== null) {
                          {{ registro.kg_aceite_consumido | number: '1.0-2' }} kg
                        } @else {
                          <span class="text-slate-400" title="Falta calibración del tanque o densidad"
                            >—</span
                          >
                        }
                      </td>
                      <td class="tabular-nums">
                        {{ registro.temperatura_aceite_c ? (registro.temperatura_aceite_c | number: '1.0-1') + ' °C' : '—' }}
                      </td>
                      <td class="tabular-nums">
                        @if (registro.desperdicios.length) {
                          @for (desperdicio of registro.desperdicios; track desperdicio.id) {
                            <span class="block">
                              {{ desperdicio.tipo_desperdicio.nombre }}:
                              {{ desperdicio.cantidad_kg | number: '1.0-2' }} kg
                            </span>
                          }
                        } @else {
                          —
                        }
                      </td>
                      <td class="whitespace-nowrap">{{ registro.usuario.nombre_completo }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </app-tarjeta>

        <!-- Recepciones de saborizado -->
        <app-tarjeta
          titulo="Recepciones de saborizado"
          [subtitulo]="datos.recepciones.length + ' recepción(es)'"
          [sinRelleno]="true"
        >
          @if (datos.recepciones.length === 0) {
            <p class="px-5 py-8 text-center text-sm text-slate-400">
              Todavía no hay recepciones registradas.
            </p>
          } @else {
            <div class="overflow-x-auto">
              <table class="tabla">
                <thead>
                  <tr>
                    <th>Horario</th>
                    <th>Turno</th>
                    <th>Sabor</th>
                    <th>Sabor usado</th>
                    <th>Canastillas</th>
                    <th>Kg recibidos</th>
                    <th>Operario</th>
                  </tr>
                </thead>
                <tbody>
                  @for (recepcion of datos.recepciones; track recepcion.id) {
                    <tr>
                      <td class="whitespace-nowrap">
                        {{ recepcion.hora_inicio | date: 'HH:mm' }} –
                        {{ recepcion.hora_fin | date: 'HH:mm' }}
                      </td>
                      <td class="whitespace-nowrap">{{ recepcion.turno.nombre }}</td>
                      <td>{{ recepcion.sabor.nombre }}</td>
                      <td class="tabular-nums">
                        {{ recepcion.cantidad_sabor_kg | number: '1.0-2' }} kg
                      </td>
                      <td class="tabular-nums">{{ recepcion.canastillas.length }}</td>
                      <td class="font-semibold tabular-nums">
                        {{ recepcion.kg_recibidos | number: '1.0-2' }} kg
                      </td>
                      <td class="whitespace-nowrap">{{ recepcion.usuario.nombre_completo }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </app-tarjeta>
      </div>

      <app-confirmar
        [abierto]="confirmacion() === 'cancelar'"
        titulo="¿Cancelar esta orden?"
        mensaje="La orden quedará marcada como Cancelada y no se le podrán registrar más datos."
        textoConfirmar="Sí, cancelar la orden"
        [peligroso]="true"
        (confirmado)="cancelar()"
        (cancelado)="confirmacion.set(null)"
      />

      <app-confirmar
        [abierto]="confirmacion() === 'eliminar'"
        titulo="¿Eliminar esta orden?"
        mensaje="La orden y todos sus registros de horno y saborizado dejarán de aparecer en listas, análisis y exportaciones. La información se conserva en la base de datos para auditoría."
        textoConfirmar="Sí, eliminar"
        [peligroso]="true"
        (confirmado)="eliminar()"
        (cancelado)="confirmacion.set(null)"
      />
    }
  `,
})
export class OrdenDetallePage {
  readonly id = input.required<string>();

  private readonly servicio = inject(OrdenesService);
  private readonly avisos = inject(NotificacionesService);
  private readonly router = inject(Router);
  protected readonly auth = inject(AuthService);

  protected readonly cargando = signal(true);
  protected readonly detalle = signal<DetalleOrden | null>(null);
  protected readonly confirmacion = signal<'cancelar' | 'eliminar' | null>(null);

  constructor() {
    queueMicrotask(() => this.cargar());
  }

  protected puedeGestionar(): boolean {
    const datos = this.detalle();
    if (!datos) {
      return false;
    }
    return this.auth.esAdmin() || datos.orden.supervisor.id === this.auth.usuario()?.id;
  }

  private cargar(): void {
    this.cargando.set(true);
    this.servicio.detalle(Number(this.id())).subscribe({
      next: (detalle) => {
        this.detalle.set(detalle);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected iniciar(): void {
    this.servicio.iniciar(Number(this.id())).subscribe(() => {
      this.avisos.exito('La orden pasó a En producción.');
      this.cargar();
    });
  }

  protected finalizar(): void {
    this.servicio.finalizar(Number(this.id())).subscribe(() => {
      this.avisos.exito('Orden finalizada.');
      this.cargar();
    });
  }

  protected cancelar(): void {
    this.confirmacion.set(null);
    this.servicio.cancelar(Number(this.id())).subscribe(() => {
      this.avisos.info('Orden cancelada.');
      this.cargar();
    });
  }

  protected eliminar(): void {
    this.confirmacion.set(null);
    this.servicio.eliminar(Number(this.id())).subscribe((respuesta) => {
      const extra = respuesta.registros_eliminados
        ? ` Se eliminaron también ${respuesta.registros_eliminados} registro(s) asociados.`
        : '';
      this.avisos.exito(`Orden eliminada.${extra}`);
      void this.router.navigate(['/ordenes']);
    });
  }
}
