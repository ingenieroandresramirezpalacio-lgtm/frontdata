import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { EstadoOrden, Orden } from '../../core/modelos/produccion.model';
import { AuthService } from '../../core/servicios/auth.service';
import { OrdenesService } from '../../core/servicios/ordenes.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { EstadoVacioComponent } from '../../ui/estado-vacio.component';
import { EtiquetaEstadoComponent } from '../../ui/etiqueta-estado.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/** Listado de ordenes con filtro por estado. */
@Component({
  selector: 'app-ordenes-lista',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    DatePipe,
    DecimalPipe,
    TarjetaComponent,
    BotonComponent,
    CargandoComponent,
    EstadoVacioComponent,
    EtiquetaEstadoComponent,
  ],
  template: `
    <div class="space-y-6">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Órdenes de producción</h1>
          <p class="mt-1 text-slate-500">
            {{ auth.esAdmin() ? 'Todas las órdenes de la planta.' : 'Las órdenes que tú creaste.' }}
          </p>
        </div>
        @if (auth.esSupervisor() || auth.esAdmin()) {
          <a routerLink="/ordenes/nueva"><app-boton>Nueva orden</app-boton></a>
        }
      </header>

      <div class="flex flex-wrap gap-2">
        @for (opcion of filtros; track opcion.valor) {
          <button
            type="button"
            (click)="cambiarFiltro(opcion.valor)"
            class="rounded-full border px-4 py-2 text-sm font-semibold transition"
            [class]="
              filtro() === opcion.valor
                ? 'border-marca-600 bg-marca-600 text-white'
                : 'border-slate-300 bg-white text-slate-600 hover:bg-slate-50'
            "
          >
            {{ opcion.texto }}
          </button>
        }
      </div>

      <app-tarjeta [sinRelleno]="true">
        @if (cargando()) {
          <app-cargando />
        } @else if (ordenes().length === 0) {
          <app-estado-vacio
            titulo="No hay órdenes que mostrar"
            descripcion="Cambia el filtro o crea una orden nueva."
          />
        } @else {
          <div class="overflow-x-auto">
            <table class="tabla">
              <thead>
                <tr>
                  <th>Orden</th>
                  <th>Fecha</th>
                  <th>Producto</th>
                  <th>Horno</th>
                  <th>Programado</th>
                  <th>Estado</th>
                  <th class="text-right">Acción</th>
                </tr>
              </thead>
              <tbody>
                @for (orden of ordenes(); track orden.id) {
                  <tr>
                    <td class="font-semibold whitespace-nowrap text-slate-800">
                      {{ orden.numero_orden }}
                      @if (orden.destino === 'exportacion') {
                        <span class="ml-1 text-xs font-semibold text-sky-700">EXP</span>
                      }
                    </td>
                    <td class="whitespace-nowrap">{{ orden.fecha | date: 'dd/MM/yyyy' }}</td>
                    <td>
                      {{ orden.producto.nombre_comercial }}
                      <span class="block text-xs text-slate-400">{{ orden.categoria.nombre }}</span>
                    </td>
                    <td class="whitespace-nowrap">{{ orden.horno.nombre }}</td>
                    <td class="whitespace-nowrap tabular-nums">
                      {{ orden.cantidad_programada | number: '1.0-2' }} kg
                      @if (orden.unidad_solicitada === 'canastillas') {
                        <span class="block text-xs text-slate-400">
                          {{ orden.cantidad_canastillas_solicitadas | number: '1.0-2' }} canastillas
                        </span>
                      }
                    </td>
                    <td>
                      <app-etiqueta-estado [estado]="orden.estado" [texto]="orden.estado_etiqueta" />
                    </td>
                    <td class="text-right">
                      <a
                        [routerLink]="['/ordenes', orden.id]"
                        class="font-semibold text-marca-700 hover:underline"
                        >Ver</a
                      >
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </app-tarjeta>
    </div>
  `,
})
export class OrdenesListaPage {
  private readonly servicio = inject(OrdenesService);
  protected readonly auth = inject(AuthService);

  protected readonly filtros: { valor: EstadoOrden | 'todas'; texto: string }[] = [
    { valor: 'todas', texto: 'Todas' },
    { valor: 'pendiente', texto: 'Pendientes' },
    { valor: 'en_produccion', texto: 'En producción' },
    { valor: 'finalizada', texto: 'Finalizadas' },
    { valor: 'cancelada', texto: 'Canceladas' },
  ];

  protected readonly filtro = signal<EstadoOrden | 'todas'>('todas');
  protected readonly cargando = signal(true);
  private readonly todas = signal<Orden[]>([]);

  protected readonly ordenes = computed(() => this.todas());

  constructor() {
    this.cargar();
  }

  protected cambiarFiltro(valor: EstadoOrden | 'todas'): void {
    this.filtro.set(valor);
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    const filtro = this.filtro();
    this.servicio.listar(filtro === 'todas' ? {} : { estado: filtro }).subscribe({
      next: (ordenes) => {
        this.todas.set(ordenes);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
