import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Orden } from '../../core/modelos/produccion.model';
import { AuthService } from '../../core/servicios/auth.service';
import { OrdenesService } from '../../core/servicios/ordenes.service';
import { CargandoComponent } from '../../ui/cargando.component';
import { EstadoVacioComponent } from '../../ui/estado-vacio.component';
import { EtiquetaEstadoComponent } from '../../ui/etiqueta-estado.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Pantalla de inicio: que se esta produciendo ahora mismo en la planta y
 * los accesos rapidos de cada rol.
 */
@Component({
  selector: 'app-inicio',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    TarjetaComponent,
    CargandoComponent,
    EstadoVacioComponent,
    EtiquetaEstadoComponent,
  ],
  template: `
    <div class="space-y-6">
      <header>
        <h1 class="text-2xl font-bold text-slate-800">
          Hola, {{ auth.usuario()?.nombre_completo }}
        </h1>
        <p class="mt-1 text-slate-500">Esto es lo que está pasando en la planta ahora mismo.</p>
      </header>

      <app-tarjeta titulo="En producción" [sinRelleno]="true">
        @if (cargando()) {
          <app-cargando />
        } @else if (enProduccion().length === 0) {
          <app-estado-vacio
            titulo="No hay órdenes en producción"
            descripcion="Cuando un supervisor inicie una orden, aparecerá aquí."
          />
        } @else {
          <ul class="divide-y divide-slate-100">
            @for (orden of enProduccion(); track orden.id) {
              <li class="flex flex-wrap items-center justify-between gap-3 px-5 py-4">
                <div>
                  <p class="font-semibold text-slate-800">
                    {{ orden.numero_orden }} · {{ orden.producto.nombre_comercial }}
                  </p>
                  <p class="text-sm text-slate-500">
                    {{ orden.horno.nombre }} · {{ orden.turno.nombre }} ·
                    {{ orden.cantidad_programada }} kg programados
                  </p>
                </div>
                <app-etiqueta-estado [estado]="orden.estado" [texto]="orden.estado_etiqueta" />
              </li>
            }
          </ul>
        }
      </app-tarjeta>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (acceso of accesos(); track acceso.ruta) {
          <a
            [routerLink]="acceso.ruta"
            class="tarjeta block p-5 transition hover:border-marca-300 hover:shadow-md"
          >
            <p class="text-lg font-bold text-slate-800">{{ acceso.titulo }}</p>
            <p class="mt-1 text-sm text-slate-500">{{ acceso.descripcion }}</p>
          </a>
        }
      </div>
    </div>
  `,
})
export class InicioPage {
  private readonly ordenes = inject(OrdenesService);
  protected readonly auth = inject(AuthService);

  protected readonly cargando = signal(true);
  protected readonly enProduccion = signal<Orden[]>([]);

  constructor() {
    // solo_propias en false: en el tablero de inicio todos ven la planta
    // completa, aunque un supervisor solo pueda gestionar las suyas.
    this.ordenes.listar({ estado: 'en_produccion', soloPropias: false }).subscribe({
      next: (ordenes) => {
        this.enProduccion.set(ordenes);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected accesos(): { ruta: string; titulo: string; descripcion: string }[] {
    switch (this.auth.rol()) {
      case 'supervisor':
        return [
          { ruta: '/ordenes/nueva', titulo: 'Nueva orden', descripcion: 'Programar una orden de producción.' },
          { ruta: '/ordenes', titulo: 'Mis órdenes', descripcion: 'Iniciar, finalizar o corregir tus órdenes.' },
        ];
      case 'operario_horno':
        return [
          { ruta: '/horno', titulo: 'Registrar tanda', descripcion: 'Bultos, aceite, temperatura y desperdicio.' },
        ];
      case 'operario_saborizado':
        return [
          { ruta: '/saborizado', titulo: 'Registrar recepción', descripcion: 'Pesar canastilla por canastilla.' },
        ];
      default:
        return [
          { ruta: '/analisis', titulo: 'Análisis', descripcion: 'Indicadores por categoría y exportación.' },
          { ruta: '/ordenes', titulo: 'Órdenes', descripcion: 'Todas las órdenes de la planta.' },
          { ruta: '/catalogos', titulo: 'Catálogos', descripcion: 'Productos, hornos, turnos y configuración.' },
        ];
    }
  }
}
