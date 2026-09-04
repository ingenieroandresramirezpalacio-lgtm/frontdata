import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import type { ItemCatalogo, Producto, ProductoGuardar } from '../../core/modelos/catalogos.model';
import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { ConfirmarComponent } from '../../ui/confirmar.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/** Productos (referencias comerciales) y su peso estimado por canastilla. */
@Component({
  selector: 'app-productos',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    RouterLink,
    DecimalPipe,
    TarjetaComponent,
    BotonComponent,
    CargandoComponent,
    ConfirmarComponent,
  ],
  template: `
    <div class="mx-auto max-w-4xl space-y-6">
      <header>
        <a routerLink="/catalogos" class="inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-slate-900 transition">
          <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" stroke-width="2.5"><path stroke-linecap="round" stroke-linejoin="round" d="M10.5 19.5L3 12m0 0l7.5-7.5M3 12h18" /></svg>
          Volver a catálogos
        </a>
        <h1 class="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Catálogo de Productos</h1>
        <p class="mt-1 text-sm text-slate-500 font-medium">Referencias comerciales de frituras, categorías y peso estimado por canastilla.</p>
      </header>

      <app-tarjeta [titulo]="editando() ? 'Modificar Producto' : 'Crear Nuevo Producto'">
        <form [formGroup]="formulario" (ngSubmit)="guardar()" class="grid gap-5 sm:grid-cols-2">
          <div class="sm:col-span-2">
            <label class="etiqueta" for="nombre">Nombre Comercial del Producto</label>
            <input id="nombre" type="text" placeholder="Ej. Papas Caseras Naturales 115g" class="campo" formControlName="nombre_comercial" />
          </div>
          <div>
            <label class="etiqueta" for="categoria">Categoría</label>
            <select id="categoria" class="campo" formControlName="categoria_id">
              <option [ngValue]="null" disabled>Selecciona una categoría…</option>
              @for (categoria of categorias(); track categoria.id) {
                <option [ngValue]="categoria.id">{{ categoria.nombre }}</option>
              }
            </select>
          </div>
          <div>
            <label class="etiqueta" for="peso">Peso Estimado por Canastilla (kg)</label>
            <input
              id="peso"
              type="number"
              inputmode="decimal"
              step="0.01"
              min="0"
              placeholder="Ej. 8.50"
              class="campo"
              formControlName="peso_estandar_canastilla_kg"
            />
            <p class="ayuda">
              Se usa para calcular canastillas pedidas. Si se deja en blanco se toma la configuración general.
            </p>
          </div>
          <div class="flex items-center gap-2 pt-2">
            <label class="flex h-11 items-center gap-3 cursor-pointer select-none">
              <input type="checkbox" formControlName="activo" class="h-5 w-5 rounded border-slate-300 text-marca-600 focus:ring-marca-500" />
              <span class="text-sm font-bold text-slate-800">Producto Activo para Producción</span>
            </label>
          </div>
          <div class="flex flex-wrap items-center gap-3 sm:col-span-2 pt-2 border-t border-slate-100">
            <app-boton tipo="submit" variante="primario" [cargando]="enviando()">
              {{ editando() ? 'Guardar Cambios' : 'Registrar Producto' }}
            </app-boton>
            @if (editando()) {
              <app-boton variante="secundario" (click)="cancelarEdicion()">Cancelar</app-boton>
            }
          </div>
        </form>
      </app-tarjeta>

      <app-tarjeta [sinRelleno]="true">
        @if (cargando()) {
          <app-cargando texto="Cargando catálogo de productos…" />
        } @else {
          <div class="overflow-x-auto">
            <table class="tabla">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Categoría</th>
                  <th class="text-right">Kg / Canastilla</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                @for (producto of productos(); track producto.id) {
                  <tr>
                    <td class="font-bold text-slate-900">{{ producto.nombre_comercial }}</td>
                    <td>
                      <span class="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                        {{ producto.categoria.nombre }}
                      </span>
                    </td>
                    <td class="text-right font-mono font-bold text-slate-700">
                      {{
                        producto.peso_estandar_canastilla_kg
                          ? (producto.peso_estandar_canastilla_kg | number: '1.0-2') + ' kg'
                          : '—'
                      }}
                    </td>
                    <td>
                      @if (producto.activo) {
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
                        (click)="editar(producto)"
                      >
                        Corregir
                      </button>
                      <button
                        type="button"
                        class="font-bold text-xs text-red-600 hover:text-red-800 transition"
                        (click)="aEliminar.set(producto)"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5" class="px-5 py-8 text-center text-slate-400 font-medium">
                      Todavía no hay productos registrados.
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
      [titulo]="'¿Eliminar ' + (aEliminar()?.nombre_comercial ?? '') + '?'"
      mensaje="Solo se puede eliminar si no tiene órdenes registradas. Si ya las tiene, desactívalo."
      textoConfirmar="Sí, eliminar"
      [peligroso]="true"
      (confirmado)="eliminar()"
      (cancelado)="aEliminar.set(null)"
    />
  `,
})
export class ProductosPage {
  private readonly fb = inject(FormBuilder);
  private readonly catalogos = inject(CatalogosService);
  private readonly avisos = inject(NotificacionesService);

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly productos = signal<Producto[]>([]);
  protected readonly categorias = signal<ItemCatalogo[]>([]);
  protected readonly editando = signal<Producto | null>(null);
  protected readonly aEliminar = signal<Producto | null>(null);

  protected readonly formulario = this.fb.group({
    nombre_comercial: this.fb.nonNullable.control('', Validators.required),
    categoria_id: this.fb.control<number | null>(null, Validators.required),
    peso_estandar_canastilla_kg: this.fb.control<number | null>(null),
    activo: this.fb.nonNullable.control(true),
  });

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    forkJoin({
      productos: this.catalogos.listarProductos(),
      categorias: this.catalogos.listarCategorias(true),
    }).subscribe({
      next: ({ productos, categorias }) => {
        this.productos.set(productos);
        this.categorias.set(categorias);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected editar(producto: Producto): void {
    this.editando.set(producto);
    this.formulario.setValue({
      nombre_comercial: producto.nombre_comercial,
      categoria_id: producto.categoria.id,
      peso_estandar_canastilla_kg: producto.peso_estandar_canastilla_kg
        ? Number(producto.peso_estandar_canastilla_kg)
        : null,
      activo: producto.activo,
    });
  }

  protected cancelarEdicion(): void {
    this.editando.set(null);
    this.formulario.reset({ nombre_comercial: '', activo: true });
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const datos: ProductoGuardar = {
      nombre_comercial: valores.nombre_comercial,
      categoria_id: valores.categoria_id!,
      activo: valores.activo,
      peso_estandar_canastilla_kg: valores.peso_estandar_canastilla_kg
        ? Number(valores.peso_estandar_canastilla_kg)
        : null,
    };

    const editando = this.editando();
    this.enviando.set(true);
    const peticion = editando
      ? this.catalogos.actualizarProducto(editando.id, datos)
      : this.catalogos.crearProducto(datos);

    peticion.subscribe({
      next: () => {
        this.enviando.set(false);
        this.avisos.exito(editando ? 'Producto actualizado.' : 'Producto agregado.');
        this.cancelarEdicion();
        this.cargar();
      },
      error: () => this.enviando.set(false),
    });
  }

  protected eliminar(): void {
    const producto = this.aEliminar();
    this.aEliminar.set(null);
    if (!producto) {
      return;
    }
    this.catalogos.eliminarProducto(producto.id).subscribe(() => {
      this.avisos.exito(`"${producto.nombre_comercial}" eliminado.`);
      this.cargar();
    });
  }
}
