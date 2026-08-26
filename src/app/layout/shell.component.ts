import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';

import { environment } from '../../environments/environment';
import { CodigoRol, ETIQUETAS_ROL } from '../core/modelos/identidad.model';
import { AuthService } from '../core/servicios/auth.service';
import { AvisosComponent } from '../ui/avisos.component';

interface OpcionMenu {
  ruta: string;
  texto: string;
  icono: string;
  roles: CodigoRol[];
}

/**
 * Marco de la aplicacion: menu lateral, barra superior y el hueco donde se
 * dibuja cada pantalla.
 *
 * El menu se arma segun el rol: a un operario de horno no se le muestran
 * secciones que no puede abrir.
 */
@Component({
  selector: 'app-shell',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, AvisosComponent],
  template: `
    <div class="min-h-screen lg:flex">
      <!-- Menu lateral (en celular se despliega desde arriba) -->
      <aside
        class="bg-slate-900 text-slate-300 lg:flex lg:w-64 lg:shrink-0 lg:flex-col"
        [class.hidden]="!menuAbierto()"
        [class.lg:flex]="true"
      >
        <div class="flex items-center gap-3 border-b border-slate-800 px-5 py-4">
          <span
            class="flex h-9 w-9 items-center justify-center rounded-lg bg-marca-600 font-black text-white"
            aria-hidden="true"
            >DC</span
          >
          <div>
            <p class="text-sm font-bold text-white">{{ appNombre }}</p>
            <p class="text-xs text-slate-400">Fritomix SAS</p>
          </div>
        </div>

        <nav class="flex-1 space-y-1 px-3 py-4">
          @for (opcion of menuVisible(); track opcion.ruta) {
            <a
              [routerLink]="opcion.ruta"
              routerLinkActive="bg-slate-800 text-white"
              [routerLinkActiveOptions]="{ exact: opcion.ruta === '/inicio' }"
              (click)="menuAbierto.set(false)"
              class="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition hover:bg-slate-800 hover:text-white"
            >
              <span class="w-5 text-center" aria-hidden="true">{{ opcion.icono }}</span>
              {{ opcion.texto }}
            </a>
          }
        </nav>

        <div class="border-t border-slate-800 px-5 py-4">
          <p class="text-sm font-semibold text-white">{{ auth.usuario()?.nombre_completo }}</p>
          <p class="text-xs text-slate-400">{{ etiquetaRol() }}</p>
          <div class="mt-3 flex gap-2">
            <a
              routerLink="/mi-cuenta"
              (click)="menuAbierto.set(false)"
              class="rounded-md border border-slate-700 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-800 hover:text-white"
              >Mi cuenta</a
            >
            <button
              type="button"
              (click)="auth.cerrarSesion()"
              class="rounded-md border border-slate-700 px-2.5 py-1.5 text-xs font-semibold hover:bg-slate-800 hover:text-white"
            >
              Salir
            </button>
          </div>
        </div>
      </aside>

      <div class="flex min-w-0 flex-1 flex-col">
        <!-- Barra superior: solo se ve en celular/tablet -->
        <header
          class="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3 lg:hidden"
        >
          <span class="font-bold text-slate-800">{{ appNombre }}</span>
          <button
            type="button"
            class="rounded-lg border border-slate-300 px-3 py-2 text-sm font-semibold"
            (click)="alternarMenu()"
            [attr.aria-expanded]="menuAbierto()"
          >
            {{ menuAbierto() ? 'Cerrar' : 'Menú' }}
          </button>
        </header>

        <main class="min-w-0 flex-1 p-4 sm:p-6">
          <router-outlet />
        </main>
      </div>
    </div>

    <app-avisos />
  `,
})
export class ShellComponent {
  protected readonly auth = inject(AuthService);
  protected readonly appNombre = environment.appNombre;
  protected readonly menuAbierto = signal(false);

  private readonly menu: OpcionMenu[] = [
    { ruta: '/inicio', texto: 'Inicio', icono: '⌂', roles: ['admin', 'supervisor', 'operario_horno', 'operario_saborizado'] },
    { ruta: '/ordenes', texto: 'Órdenes', icono: '☰', roles: ['admin', 'supervisor'] },
    { ruta: '/horno', texto: 'Registro de horno', icono: '♨', roles: ['admin', 'operario_horno'] },
    { ruta: '/saborizado', texto: 'Saborizado', icono: '◍', roles: ['admin', 'operario_saborizado'] },
    { ruta: '/analisis', texto: 'Análisis', icono: '◫', roles: ['admin'] },
    { ruta: '/catalogos', texto: 'Catálogos', icono: '⚙', roles: ['admin'] },
    { ruta: '/usuarios', texto: 'Usuarios', icono: '☺', roles: ['admin'] },
  ];

  protected readonly menuVisible = computed(() => {
    const rol = this.auth.rol();
    return rol ? this.menu.filter((opcion) => opcion.roles.includes(rol)) : [];
  });

  protected readonly etiquetaRol = computed(() => {
    const rol = this.auth.rol();
    return rol ? ETIQUETAS_ROL[rol] : '';
  });

  /** Abre o cierra el menú lateral en celular. */
  protected alternarMenu(): void {
    this.menuAbierto.update((abierto) => !abierto);
  }
}
