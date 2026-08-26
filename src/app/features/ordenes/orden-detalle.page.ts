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
      <app-cargando texto="Cargando expediente de la orden…" />
    } @else if (detalle(); as datos) {
      <div class="space-y-6">
        <header class="flex flex-wrap items-start justify-between gap-4">
          <div>
            <a routerLink="/ordenes" class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
              Volver al listado
            </a>
            <div class="mt-2 flex flex-wrap items-center gap-3">
              <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900 font-mono">
                #{{ datos.orden.numero_orden }}
              </h1>
              <app-etiqueta-estado
                [estado]="datos.orden.estado"
                [texto]="datos.orden.estado_etiqueta"
              />
              @if (datos.orden.destino === 'exportacion') {
                <span class="rounded-lg bg-sky-50 px-2.5 py-1 text-xs font-bold text-sky-800 border border-sky-200">
                  ✈️ Lote de Exportación
                </span>
              }
            </div>
            <p class="mt-1 text-sm font-semibold text-slate-600">
              {{ datos.orden.producto.nombre_comercial }} · <span class="text-slate-400 font-normal">{{ datos.orden.categoria.nombre }}</span> · <span class="text-marca-700 font-bold">{{ datos.orden.horno.nombre }}</span>
            </p>
          </div>

          @if (puedeGestionar()) {
            <div class="flex flex-wrap items-center gap-2">
              @if (datos.orden.estado === 'pendiente') {
                <app-boton variante="primario" (click)="iniciar()">
                  <span class="flex items-center gap-1.5">
                    <span>▶️</span> Iniciar Producción
                  </span>
                </app-boton>
              }
              @if (datos.orden.estado === 'en_produccion') {
                <app-boton variante="acento" (click)="finalizar()">
                  <span class="flex items-center gap-1.5">
                    <span>🏁</span> Finalizar Orden
                  </span>
                </app-boton>
              }
              @if (datos.orden.estado === 'pendiente' || datos.orden.estado === 'en_produccion') {
                <a [routerLink]="['/ordenes', datos.orden.id, 'editar']">
                  <app-boton variante="secundario">Editar</app-boton>
                </a>
                <app-boton variante="secundario" (click)="confirmacion.set('cancelar')">
                  Cancelar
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

        <!-- Avance y Rendimiento -->
        <div class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <app-indicador
            nombre="Meta Programada"
            [valor]="datos.orden.cantidad_programada"
            unidad="kg"
            tono="marca"
          />
          <app-indicador
            nombre="Papa Frita Recibida"
            [valor]="datos.totales.kg_papa_frita"
            unidad="kg"
            tono="verde"
          />
          <app-indicador
            nombre="Papa Cruda Alimentada"
            [valor]="datos.totales.kg_crudos"
            unidad="kg"
            tono="ambar"
          />
          <app-indicador
            nombre="Avance Cumplido"
            [valor]="datos.totales.avance_porcentaje"
            unidad="%"
            tono="azul"
            faltante="Aún no hay recepciones registradas"
          />
        </div>

        <!-- Datos de la orden -->
        <app-tarjeta titulo="Ficha Técnica de la Orden">
          <dl class="grid gap-5 text-sm sm:grid-cols-3">
            <div class="rounded-xl bg-slate-50 p-3.5 border border-slate-200/60">
              <dt class="text-xs font-bold uppercase tracking-wider text-slate-400">Fecha de Programación</dt>
              <dd class="mt-1 font-mono font-bold text-slate-900 text-sm">{{ datos.orden.fecha | date: 'dd/MM/yyyy' }}</dd>
            </div>
            <div class="rounded-xl bg-slate-50 p-3.5 border border-slate-200/60">
              <dt class="text-xs font-bold uppercase tracking-wider text-slate-400">Turno Operativo</dt>
              <dd class="mt-1 font-bold text-slate-900 text-sm">{{ datos.orden.turno.nombre }}</dd>
            </div>
            <div class="rounded-xl bg-slate-50 p-3.5 border border-slate-200/60">
              <dt class="text-xs font-bold uppercase tracking-wider text-slate-400">Supervisor Responsable</dt>
              <dd class="mt-1 font-bold text-slate-900 text-sm">{{ datos.orden.supervisor.nombre_completo }}</dd>
            </div>
            <div class="rounded-xl bg-slate-50 p-3.5 border border-slate-200/60">
              <dt class="text-xs font-bold uppercase tracking-wider text-slate-400">Volumen Solicitado</dt>
              <dd class="mt-1 font-mono font-bold text-slate-900 text-sm">
                @if (datos.orden.unidad_solicitada === 'canastillas') {
                  {{ datos.orden.cantidad_canastillas_solicitadas | number: '1.0-2' }} canastillas
                  <span class="text-xs text-slate-500 font-normal">({{ datos.orden.cantidad_programada | number: '1.0-2' }} kg)</span>
                } @else {
                  {{ datos.orden.cantidad_programada | number: '1.0-2' }} kg
                }
              </dd>
            </div>
            <div class="rounded-xl bg-slate-50 p-3.5 border border-slate-200/60">
              <dt class="text-xs font-bold uppercase tracking-wider text-slate-400">Hora de Inicio Real</dt>
              <dd class="mt-1 font-mono font-bold text-slate-900 text-sm">
                {{ datos.orden.hora_inicio ? (datos.orden.hora_inicio | date: 'dd/MM/yyyy HH:mm') : 'Sin iniciar' }}
              </dd>
            </div>
            <div class="rounded-xl bg-slate-50 p-3.5 border border-slate-200/60">
              <dt class="text-xs font-bold uppercase tracking-wider text-slate-400">Hora de Cierre</dt>
              <dd class="mt-1 font-mono font-bold text-slate-900 text-sm">
                {{ datos.orden.hora_fin ? (datos.orden.hora_fin | date: 'dd/MM/yyyy HH:mm') : 'En curso' }}
              </dd>
            </div>
          </dl>
        </app-tarjeta>

        <!-- Tandas de horno -->
        <app-tarjeta
          titulo="Tandas de Horno Registradas"
          [subtitulo]="datos.registros_horno.length + ' registro(s) de pesaje crudo y calibración'"
          [sinRelleno]="true"
        >
          @if (datos.registros_horno.length === 0) {
            <p class="px-5 py-8 text-center text-sm text-slate-400">
              Todavía no hay tandas registradas en horno para esta orden.
            </p>
          } @else {
            <div class="overflow-x-auto">
              <table class="tabla">
                <thead>
                  <tr>
                    <th>Horario</th>
                    <th>Bultos</th>
                    <th>Kg Crudos</th>
                    <th>Aceite</th>
                    <th>Temp.</th>
                    <th>Desperdicios</th>
                    <th>Operario</th>
                  </tr>
                </thead>
                <tbody>
                  @for (registro of datos.registros_horno; track registro.id) {
                    <tr class="hover:bg-slate-50/70 transition-colors">
                      <td class="whitespace-nowrap font-mono text-xs text-slate-700">
                        {{ registro.hora_inicio | date: 'HH:mm' }} –
                        {{ registro.hora_fin | date: 'HH:mm' }}
                      </td>
                      <td class="tabular-nums font-mono text-xs">{{ registro.cantidad_bultos | number: '1.0-2' }}</td>
                      <td class="tabular-nums font-mono font-bold text-xs text-slate-900">
                        {{ registro.kg_crudos_calculados | number: '1.0-2' }} kg
                      </td>
                      <td class="tabular-nums font-mono text-xs">
                        @if (registro.kg_aceite_consumido !== null) {
                          {{ registro.kg_aceite_consumido | number: '1.0-2' }} kg
                        } @else {
                          <span class="text-slate-400" title="Falta calibración del tanque o densidad">—</span>
                        }
                      </td>
                      <td class="tabular-nums font-mono text-xs text-slate-700">
                        {{ registro.temperatura_aceite_c ? (registro.temperatura_aceite_c | number: '1.0-1') + ' °C' : '—' }}
                      </td>
                      <td class="tabular-nums text-xs">
                        @if (registro.desperdicios.length) {
                          @for (desperdicio of registro.desperdicios; track desperdicio.id) {
                            <span class="inline-block bg-rose-50 text-rose-700 px-1.5 py-0.5 rounded border border-rose-200/60 font-mono text-[11px] mr-1">
                              {{ desperdicio.tipo_desperdicio.nombre }}: {{ desperdicio.cantidad_kg | number: '1.0-2' }}kg
                            </span>
                          }
                        } @else {
                          <span class="text-slate-400">—</span>
                        }
                      </td>
                      <td class="whitespace-nowrap text-xs font-medium text-slate-700">{{ registro.usuario.nombre_completo }}</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </app-tarjeta>

        <!-- Recepciones de saborizado -->
        <app-tarjeta
          titulo="Recepciones de Saborizado"
          [subtitulo]="datos.recepciones.length + ' pesaje(s) de producto terminado recibidos'"
          [sinRelleno]="true"
        >
          @if (datos.recepciones.length === 0) {
            <p class="px-5 py-8 text-center text-sm text-slate-400">
              Todavía no hay recepciones registradas en la estación de saborizado.
            </p>
          } @else {
            <div class="overflow-x-auto">
              <table class="tabla">
                <thead>
                  <tr>
                    <th>Horario</th>
                    <th>Turno</th>
                    <th>Sabor</th>
                    <th>Sabor Usado</th>
                    <th>Canastillas</th>
                    <th>Kg Recibidos</th>
                    <th>Operario</th>
                  </tr>
                </thead>
                <tbody>
                  @for (recepcion of datos.recepciones; track recepcion.id) {
                    <tr class="hover:bg-slate-50/70 transition-colors">
                      <td class="whitespace-nowrap font-mono text-xs text-slate-700">
                        {{ recepcion.hora_inicio | date: 'HH:mm' }} –
                        {{ recepcion.hora_fin | date: 'HH:mm' }}
                      </td>
                      <td class="whitespace-nowrap text-xs font-semibold text-slate-700">{{ recepcion.turno.nombre }}</td>
                      <td class="text-xs font-bold text-slate-900">{{ recepcion.sabor.nombre }}</td>
                      <td class="tabular-nums font-mono text-xs">
                        {{ recepcion.cantidad_sabor_kg | number: '1.0-2' }} kg
                      </td>
                      <td class="tabular-nums font-mono text-xs">{{ recepcion.canastillas.length }}</td>
                      <td class="font-mono font-extrabold text-xs text-emerald-800 tabular-nums">
                        {{ recepcion.kg_recibidos | number: '1.0-2' }} kg
                      </td>
                      <td class="whitespace-nowrap text-xs font-medium text-slate-700">{{ recepcion.usuario.nombre_completo }}</td>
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
