import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { Usuario } from '../../core/modelos/identidad.model';
import { AuthService } from '../../core/servicios/auth.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { UsuariosService } from '../../core/servicios/usuarios.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { ConfirmarComponent } from '../../ui/confirmar.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/** Usuarios del sistema (solo Administrador). */
@Component({
  selector: 'app-usuarios-lista',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink, TarjetaComponent, BotonComponent, CargandoComponent, ConfirmarComponent],
  template: `
    <div class="mx-auto max-w-4xl space-y-6">
      <header class="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 class="text-2xl font-bold text-slate-800">Usuarios</h1>
          <p class="mt-1 text-slate-500">Quién puede entrar a la app y con qué permisos.</p>
        </div>
        <a routerLink="/usuarios/nuevo"><app-boton>Nuevo usuario</app-boton></a>
      </header>

      <app-tarjeta [sinRelleno]="true">
        @if (cargando()) {
          <app-cargando />
        } @else {
          <div class="overflow-x-auto">
            <table class="tabla">
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Usuario</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                @for (usuario of usuarios(); track usuario.id) {
                  <tr>
                    <td class="font-medium text-slate-800">{{ usuario.nombre_completo }}</td>
                    <td>{{ usuario.nombre_usuario }}</td>
                    <td>{{ usuario.rol.nombre }}</td>
                    <td>
                      @if (usuario.activo) {
                        <span class="text-emerald-700">Activo</span>
                      } @else {
                        <span class="text-slate-400">Inactivo</span>
                      }
                    </td>
                    <td class="space-x-3 text-right whitespace-nowrap">
                      <a
                        [routerLink]="['/usuarios', usuario.id]"
                        class="font-semibold text-marca-700 hover:underline"
                        >Corregir</a
                      >
                      @if (usuario.id !== auth.usuario()?.id) {
                        <button
                          type="button"
                          class="font-semibold text-red-600 hover:underline"
                          (click)="aEliminar.set(usuario)"
                        >
                          Eliminar
                        </button>
                      }
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </app-tarjeta>
    </div>

    <app-confirmar
      [abierto]="aEliminar() !== null"
      [titulo]="'¿Eliminar a ' + (aEliminar()?.nombre_completo ?? '') + '?'"
      mensaje="No podrá volver a entrar y desaparecerá de la lista, pero sus órdenes y registros históricos se conservan tal como están."
      textoConfirmar="Sí, eliminar"
      [peligroso]="true"
      (confirmado)="eliminar()"
      (cancelado)="aEliminar.set(null)"
    />
  `,
})
export class UsuariosListaPage {
  private readonly servicio = inject(UsuariosService);
  private readonly avisos = inject(NotificacionesService);
  protected readonly auth = inject(AuthService);

  protected readonly cargando = signal(true);
  protected readonly usuarios = signal<Usuario[]>([]);
  protected readonly aEliminar = signal<Usuario | null>(null);

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    this.servicio.listar().subscribe({
      next: (usuarios) => {
        this.usuarios.set(usuarios);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected eliminar(): void {
    const usuario = this.aEliminar();
    this.aEliminar.set(null);
    if (!usuario) {
      return;
    }
    this.servicio.eliminar(usuario.id).subscribe(() => {
      this.avisos.exito(`${usuario.nombre_completo} fue eliminado.`);
      this.cargar();
    });
  }
}
