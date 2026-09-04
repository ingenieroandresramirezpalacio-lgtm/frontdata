import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import type { Observable } from 'rxjs';

import type { CatalogoGuardar, ItemCatalogo } from '../../core/modelos/catalogos.model';
import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { ConfirmarComponent } from '../../ui/confirmar.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

type TipoCatalogo = 'categorias' | 'sabores' | 'tipos-desperdicio';

interface Textos {
  titulo: string;
  singular: string;
  descripcion: string;
}

/**
 * Pantalla reutilizable para los catalogos que solo tienen nombre y estado:
 * categorias, sabores y tipos de desperdicio.
 *
 * Es la misma pantalla tres veces: cambia el texto y a que endpoint llama,
 * segun el dato "catalogo" de la ruta (ver app.routes.ts). Asi no hay tres
 * copias del mismo codigo que despues se desincronizan.
 */
@Component({
  selector: 'app-catalogo-simple',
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
        <a routerLink="/catalogos" class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Volver a catálogos
        </a>
        <h1 class="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">{{ textos().titulo }}</h1>
        <p class="mt-1 text-sm text-slate-500 font-medium">{{ textos().descripcion }}</p>
      </header>

      <app-tarjeta [titulo]="editando() ? 'Modificar ' + textos().singular : 'Agregar ' + textos().singular">
        <form [formGroup]="formulario" (ngSubmit)="guardar()" class="flex flex-wrap items-end gap-4">
          <div class="min-w-64 flex-1">
            <label class="etiqueta" for="nombre">Nombre de {{ textos().singular }}</label>
            <input id="nombre" type="text" placeholder="Ej. Nombre…" class="campo" formControlName="nombre" />
          </div>
          <label class="flex h-11 items-center gap-2.5 text-sm font-bold text-slate-800 cursor-pointer select-none">
            <input type="checkbox" formControlName="activo" class="h-5 w-5 rounded border-slate-300 text-marca-600 focus:ring-marca-500" />
            Activo
          </label>
          <div class="flex items-center gap-2">
            <app-boton tipo="submit" variante="primario" [cargando]="enviando()">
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
          <app-cargando texto="Cargando catálogo…" />
        } @else {
          <table class="tabla">
            <thead>
              <tr>
                <th>Nombre</th>
                <th>Estado</th>
                <th class="text-right">Acciones</th>
              </tr>
            </thead>
            <tbody>
              @for (item of items(); track item.id) {
                <tr>
                  <td class="font-bold text-slate-900">{{ item.nombre }}</td>
                  <td>
                    @if (item.activo) {
                      <span class="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-800 border border-emerald-200/60">
                        <span class="h-1.5 w-1.5 rounded-full bg-emerald-500"></span>
                        Activo
                      </span>
                    } @else {
                      <span class="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-bold text-slate-500 border border-slate-200">
                        <span class="h-1.5 w-1.5 rounded-full bg-slate-400"></span>
                        Inactivo
                      </span>
                    }
                  </td>
                  <td class="space-x-3 text-right whitespace-nowrap">
                    <button
                      type="button"
                      class="font-bold text-xs text-marca-700 hover:text-marca-900 transition"
                      (click)="editar(item)"
                    >
                      Corregir
                    </button>
                    <button
                      type="button"
                      class="font-bold text-xs text-red-600 hover:text-red-800 transition"
                      (click)="aEliminar.set(item)"
                    >
                      Eliminar
                    </button>
                  </td>
                </tr>
              } @empty {
                <tr>
                  <td colspan="3" class="px-5 py-8 text-center text-slate-400 font-medium">
                    Todavía no hay registros en este catálogo.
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
      mensaje="Solo se puede eliminar si nunca se ha usado. Si ya tiene datos asociados, desactívalo en vez de eliminarlo."
      textoConfirmar="Sí, eliminar"
      [peligroso]="true"
      (confirmado)="eliminar()"
      (cancelado)="aEliminar.set(null)"
    />
  `,
})
export class CatalogoSimplePage {
  private readonly fb = inject(FormBuilder);
  private readonly catalogos = inject(CatalogosService);
  private readonly avisos = inject(NotificacionesService);
  private readonly ruta = inject(ActivatedRoute);

  private readonly tipo: TipoCatalogo = this.ruta.snapshot.data['catalogo'] ?? 'categorias';

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly items = signal<ItemCatalogo[]>([]);
  protected readonly editando = signal<ItemCatalogo | null>(null);
  protected readonly aEliminar = signal<ItemCatalogo | null>(null);

  protected readonly formulario = this.fb.nonNullable.group({
    nombre: ['', [Validators.required, Validators.maxLength(100)]],
    activo: [true],
  });

  constructor() {
    this.cargar();
  }

  protected textos(): Textos {
    switch (this.tipo) {
      case 'sabores':
        return {
          titulo: 'Sabores',
          singular: 'sabor',
          descripcion: 'Los sabores disponibles al registrar una recepción de saborizado.',
        };
      case 'tipos-desperdicio':
        return {
          titulo: 'Tipos de desperdicio',
          singular: 'tipo',
          descripcion: 'Se pueden agregar los que la planta necesite, sin tocar el código.',
        };
      default:
        return {
          titulo: 'Categorías de producto',
          singular: 'categoría',
          descripcion: 'Cambiar el tamaño de la hojuela no crea una categoría nueva.',
        };
    }
  }

  private cargar(): void {
    this.cargando.set(true);
    const peticion =
      this.tipo === 'sabores'
        ? this.catalogos.listarSabores()
        : this.tipo === 'tipos-desperdicio'
          ? this.catalogos.listarTiposDesperdicio()
          : this.catalogos.listarCategorias();

    peticion.subscribe({
      next: (items) => {
        this.items.set(items);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected editar(item: ItemCatalogo): void {
    this.editando.set(item);
    this.formulario.setValue({ nombre: item.nombre, activo: item.activo });
  }

  protected cancelarEdicion(): void {
    this.editando.set(null);
    this.formulario.reset({ nombre: '', activo: true });
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const datos = this.formulario.getRawValue() as CatalogoGuardar;
    const editando = this.editando();
    this.enviando.set(true);

    const peticion: Observable<ItemCatalogo> = editando
      ? this.actualizar(editando.id, datos)
      : this.crear(datos);

    peticion.subscribe({
      next: () => {
        this.enviando.set(false);
        this.avisos.exito(editando ? 'Cambios guardados.' : 'Agregado.');
        this.cancelarEdicion();
        this.cargar();
      },
      error: () => this.enviando.set(false),
    });
  }

  protected eliminar(): void {
    const item = this.aEliminar();
    this.aEliminar.set(null);
    if (!item) {
      return;
    }

    const peticion =
      this.tipo === 'sabores'
        ? this.catalogos.eliminarSabor(item.id)
        : this.tipo === 'tipos-desperdicio'
          ? this.catalogos.eliminarTipoDesperdicio(item.id)
          : this.catalogos.eliminarCategoria(item.id);

    peticion.subscribe({
      next: () => {
        this.avisos.exito(`"${item.nombre}" eliminado.`);
        this.cargar();
      },
    });
  }

  private crear(datos: CatalogoGuardar): Observable<ItemCatalogo> {
    switch (this.tipo) {
      case 'sabores':
        return this.catalogos.crearSabor(datos);
      case 'tipos-desperdicio':
        return this.catalogos.crearTipoDesperdicio(datos);
      default:
        return this.catalogos.crearCategoria(datos);
    }
  }

  private actualizar(id: number, datos: CatalogoGuardar): Observable<ItemCatalogo> {
    switch (this.tipo) {
      case 'sabores':
        return this.catalogos.actualizarSabor(id, datos);
      case 'tipos-desperdicio':
        return this.catalogos.actualizarTipoDesperdicio(id, datos);
      default:
        return this.catalogos.actualizarCategoria(id, datos);
    }
  }
}
