import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink } from '@angular/router';

/** Menu de los catalogos que administra el Administrador. */
@Component({
  selector: 'app-catalogos-indice',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterLink],
  template: `
    <div class="space-y-6">
      <header>
        <h1 class="text-2xl font-bold text-slate-800">Catálogos</h1>
        <p class="mt-1 text-slate-500">
          Lo que la app usa para armar las órdenes y hacer los cálculos.
        </p>
      </header>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        @for (item of catalogos; track item.ruta) {
          <a
            [routerLink]="item.ruta"
            class="tarjeta block p-5 transition hover:border-marca-300 hover:shadow-md"
          >
            <p class="text-lg font-bold text-slate-800">{{ item.titulo }}</p>
            <p class="mt-1 text-sm text-slate-500">{{ item.descripcion }}</p>
          </a>
        }
      </div>
    </div>
  `,
})
export class CatalogosIndicePage {
  protected readonly catalogos = [
    {
      ruta: '/catalogos/productos',
      titulo: 'Productos',
      descripcion: 'Referencias comerciales y su peso estimado por canastilla.',
    },
    {
      ruta: '/catalogos/categorias',
      titulo: 'Categorías',
      descripcion: 'Hojuela, rizada, cabello de ángel…',
    },
    { ruta: '/catalogos/sabores', titulo: 'Sabores', descripcion: 'Los sabores que se aplican en saborizado.' },
    {
      ruta: '/catalogos/hornos',
      titulo: 'Hornos',
      descripcion: 'Qué produce cada horno y la calibración de su tanque de aceite.',
    },
    { ruta: '/catalogos/turnos', titulo: 'Turnos', descripcion: 'Horarios de la planta, incluido el nocturno.' },
    {
      ruta: '/catalogos/tipos-desperdicio',
      titulo: 'Tipos de desperdicio',
      descripcion: 'Papa quemada y cualquier otro tipo que haga falta.',
    },
    {
      ruta: '/catalogos/densidad-aceite',
      titulo: 'Densidad del aceite',
      descripcion: 'Muestreos por horno y fecha: con esto se calculan los kg de aceite.',
    },
    {
      ruta: '/catalogos/configuracion',
      titulo: 'Configuración',
      descripcion: 'Peso estándar del bulto y de la canastilla.',
    },
  ];
}
