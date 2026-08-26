import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Orden } from '../../core/modelos/produccion.model';
import { OrdenesService } from '../../core/servicios/ordenes.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { EstadoVacioComponent } from '../../ui/estado-vacio.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Punto de entrada del operario de horno: solo las ordenes que estan En
 * produccion, porque son las unicas a las que puede registrarles datos.
 */
@Component({
  selector: 'app-horno-lista',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    RouterLink,
    DecimalPipe,
    TarjetaComponent,
    BotonComponent,
    CargandoComponent,
    EstadoVacioComponent,
  ],
  template: `
    <div class="space-y-6">
      <header>
        <h1 class="text-2xl font-bold text-slate-800">Registro de horno</h1>
        <p class="mt-1 text-slate-500">
          Elige la orden que estás friyendo para registrar la tanda.
        </p>
      </header>

      @if (cargando()) {
        <app-cargando />
      } @else if (ordenes().length === 0) {
        <app-tarjeta [sinRelleno]="true">
          <app-estado-vacio
            titulo="No hay órdenes en producción"
            descripcion="Cuando el supervisor inicie una orden en tu horno, aparecerá aquí."
          />
        </app-tarjeta>
      } @else {
        <div class="grid gap-4 sm:grid-cols-2">
          @for (orden of ordenes(); track orden.id) {
            <app-tarjeta>
              <p class="text-sm font-semibold text-marca-700">{{ orden.horno.nombre }}</p>
              <p class="mt-1 text-lg font-bold text-slate-800">{{ orden.numero_orden }}</p>
              <p class="text-slate-600">{{ orden.producto.nombre_comercial }}</p>
              <p class="mt-1 text-sm text-slate-500">
                {{ orden.cantidad_programada | number: '1.0-2' }} kg programados ·
                {{ orden.turno.nombre }}
              </p>
              <div class="mt-4">
                <a [routerLink]="['/horno', orden.id]">
                  <app-boton tamano="grande" [anchoCompleto]="true">Registrar tanda</app-boton>
                </a>
              </div>
            </app-tarjeta>
          }
        </div>
      }
    </div>
  `,
})
export class HornoListaPage {
  private readonly servicio = inject(OrdenesService);

  protected readonly cargando = signal(true);
  protected readonly ordenes = signal<Orden[]>([]);

  constructor() {
    this.servicio.listar({ estado: 'en_produccion', soloPropias: false }).subscribe({
      next: (ordenes) => {
        this.ordenes.set(ordenes);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }
}
