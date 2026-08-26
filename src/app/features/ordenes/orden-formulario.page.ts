import { ChangeDetectionStrategy, Component, computed, effect, inject, input, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import { Horno, ItemCatalogo, Producto, Turno } from '../../core/modelos/catalogos.model';
import { OrdenGuardar } from '../../core/modelos/produccion.model';
import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { OrdenesService } from '../../core/servicios/ordenes.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Crear o corregir una orden.
 *
 * Las mismas reglas del backend se reflejan aqui para ayudar al supervisor
 * ANTES de enviar (que hornos sirven para esta categoria, que productos
 * pertenecen a ella). La validacion de verdad la sigue haciendo la API:
 * esto es solo comodidad, no seguridad.
 */
@Component({
  selector: 'app-orden-formulario',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, RouterLink, TarjetaComponent, BotonComponent, CargandoComponent],
  template: `
    <div class="mx-auto max-w-3xl space-y-6">
      <header>
        <a routerLink="/ordenes" class="text-sm font-semibold text-marca-700 hover:underline"
          >← Volver a órdenes</a
        >
        <h1 class="mt-2 text-2xl font-bold text-slate-800">
          {{ id() ? 'Corregir orden' : 'Nueva orden de producción' }}
        </h1>
      </header>

      @if (cargando()) {
        <app-cargando />
      } @else {
        <app-tarjeta>
          <form [formGroup]="formulario" (ngSubmit)="guardar()" class="space-y-5">
            <div class="grid gap-5 sm:grid-cols-2">
              <div>
                <label class="etiqueta" for="destino">Destino</label>
                <select id="destino" class="campo" formControlName="destino">
                  <option value="nacional">Nacional</option>
                  <option value="exportacion">Exportación</option>
                </select>
                @if (formulario.value.destino === 'exportacion') {
                  <p class="ayuda">Solo se listan los hornos habilitados para exportar.</p>
                }
              </div>

              <div>
                <label class="etiqueta" for="turno">Turno</label>
                <select id="turno" class="campo" formControlName="turno_id">
                  <option [ngValue]="null" disabled>Selecciona…</option>
                  @for (turno of turnos(); track turno.id) {
                    <option [ngValue]="turno.id">{{ turno.nombre }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="etiqueta" for="categoria">Categoría</label>
                <select id="categoria" class="campo" formControlName="categoria_id">
                  <option [ngValue]="null" disabled>Selecciona…</option>
                  @for (categoria of categorias(); track categoria.id) {
                    <option [ngValue]="categoria.id">{{ categoria.nombre }}</option>
                  }
                </select>
              </div>

              <div>
                <label class="etiqueta" for="producto">Producto</label>
                <select id="producto" class="campo" formControlName="producto_id">
                  <option [ngValue]="null" disabled>Selecciona…</option>
                  @for (producto of productosDeCategoria(); track producto.id) {
                    <option [ngValue]="producto.id">{{ producto.nombre_comercial }}</option>
                  }
                </select>
                @if (formulario.value.categoria_id && productosDeCategoria().length === 0) {
                  <p class="ayuda text-amber-700">
                    Esa categoría no tiene productos activos. Créalos en Catálogos > Productos.
                  </p>
                }
              </div>

              <div class="sm:col-span-2">
                <label class="etiqueta" for="horno">Horno</label>
                <select id="horno" class="campo" formControlName="horno_id">
                  <option [ngValue]="null" disabled>Selecciona…</option>
                  @for (horno of hornosPosibles(); track horno.id) {
                    <option [ngValue]="horno.id">{{ horno.nombre }}</option>
                  }
                </select>
                @if (hornosPosibles().length === 0) {
                  <p class="ayuda text-amber-700">
                    Ningún horno activo puede producir eso. Revísalo en Catálogos > Hornos.
                  </p>
                }
              </div>
            </div>

            <fieldset class="rounded-lg border border-slate-200 p-4">
              <legend class="px-1 text-sm font-semibold text-slate-700">Cantidad pedida</legend>

              <div class="flex flex-wrap gap-4">
                <label class="flex items-center gap-2 text-sm font-medium">
                  <input type="radio" formControlName="unidad_solicitada" value="kg" />
                  En kilos
                </label>
                <label class="flex items-center gap-2 text-sm font-medium">
                  <input type="radio" formControlName="unidad_solicitada" value="canastillas" />
                  En canastillas
                </label>
              </div>

              @if (formulario.value.unidad_solicitada === 'kg') {
                <div class="mt-4">
                  <label class="etiqueta" for="kg">Kilos programados</label>
                  <input
                    id="kg"
                    type="number"
                    inputmode="decimal"
                    step="0.01"
                    min="0.01"
                    class="campo"
                    formControlName="cantidad_kg"
                  />
                </div>
              } @else {
                <div class="mt-4">
                  <label class="etiqueta" for="canastillas">Canastillas solicitadas</label>
                  <input
                    id="canastillas"
                    type="number"
                    inputmode="decimal"
                    step="0.01"
                    min="0.01"
                    class="campo"
                    formControlName="cantidad_canastillas"
                  />
                  <p class="ayuda">
                    Se convierten a kilos con el peso estándar de canastilla del producto (o el
                    general). El peso real de cada canastilla se sigue pesando en saborizado.
                  </p>
                </div>
              }
            </fieldset>

            <div class="flex flex-wrap gap-3">
              <app-boton tipo="submit" [cargando]="enviando()">
                {{ id() ? 'Guardar cambios' : 'Crear orden' }}
              </app-boton>
              <a routerLink="/ordenes"><app-boton variante="secundario">Cancelar</app-boton></a>
            </div>
          </form>
        </app-tarjeta>
      }
    </div>
  `,
})
export class OrdenFormularioPage {
  /** Llega de la ruta /ordenes/:id/editar (withComponentInputBinding). */
  readonly id = input<string | undefined>();

  private readonly fb = inject(FormBuilder);
  private readonly catalogos = inject(CatalogosService);
  private readonly ordenes = inject(OrdenesService);
  private readonly avisos = inject(NotificacionesService);
  private readonly router = inject(Router);

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);

  protected readonly turnos = signal<Turno[]>([]);
  protected readonly categorias = signal<ItemCatalogo[]>([]);
  protected readonly hornos = signal<Horno[]>([]);
  protected readonly productos = signal<Producto[]>([]);

  protected readonly formulario = this.fb.group({
    destino: this.fb.nonNullable.control<'nacional' | 'exportacion'>('nacional'),
    turno_id: this.fb.control<number | null>(null, Validators.required),
    categoria_id: this.fb.control<number | null>(null, Validators.required),
    producto_id: this.fb.control<number | null>(null, Validators.required),
    horno_id: this.fb.control<number | null>(null, Validators.required),
    unidad_solicitada: this.fb.nonNullable.control<'kg' | 'canastillas'>('kg'),
    cantidad_kg: this.fb.control<number | null>(null),
    cantidad_canastillas: this.fb.control<number | null>(null),
  });

  /** Se recalcula solo cuando cambia la categoria elegida. */
  private readonly valores = signal(this.formulario.getRawValue());

  protected readonly productosDeCategoria = computed(() => {
    const categoriaId = this.valores().categoria_id;
    return categoriaId
      ? this.productos().filter((producto) => producto.categoria.id === categoriaId)
      : [];
  });

  protected readonly hornosPosibles = computed(() => {
    const { destino, categoria_id } = this.valores();
    if (destino === 'exportacion') {
      // Para exportacion manda el permiso del horno, no la categoria.
      return this.hornos().filter((horno) => horno.apto_exportacion);
    }
    return categoria_id
      ? this.hornos().filter((horno) => horno.categorias.some((c) => c.id === categoria_id))
      : this.hornos();
  });

  constructor() {
    this.formulario.valueChanges.subscribe(() => this.valores.set(this.formulario.getRawValue()));

    // Si cambia la categoria, el producto elegido puede dejar de valer.
    effect(() => {
      const productos = this.productosDeCategoria();
      const productoId = this.formulario.controls.producto_id.value;
      if (productoId && !productos.some((producto) => producto.id === productoId)) {
        this.formulario.controls.producto_id.setValue(null);
      }
    });

    forkJoin({
      turnos: this.catalogos.listarTurnos(true),
      categorias: this.catalogos.listarCategorias(true),
      hornos: this.catalogos.listarHornos(true),
      productos: this.catalogos.listarProductos(true),
    }).subscribe({
      next: ({ turnos, categorias, hornos, productos }) => {
        this.turnos.set(turnos);
        this.categorias.set(categorias);
        this.hornos.set(hornos);
        this.productos.set(productos);

        const id = this.id();
        if (id) {
          this.cargarOrden(Number(id));
        } else {
          this.cargando.set(false);
        }
      },
      error: () => this.cargando.set(false),
    });
  }

  private cargarOrden(id: number): void {
    this.ordenes.detalle(id).subscribe({
      next: ({ orden }) => {
        this.formulario.patchValue({
          destino: orden.destino,
          turno_id: orden.turno.id,
          categoria_id: orden.categoria.id,
          producto_id: orden.producto.id,
          horno_id: orden.horno.id,
          unidad_solicitada: orden.unidad_solicitada,
          cantidad_kg: orden.unidad_solicitada === 'kg' ? Number(orden.cantidad_programada) : null,
          cantidad_canastillas: orden.cantidad_canastillas_solicitadas
            ? Number(orden.cantidad_canastillas_solicitadas)
            : null,
        });
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      this.avisos.error('Faltan datos por completar en el formulario.');
      return;
    }

    const valores = this.formulario.getRawValue();
    const datos: OrdenGuardar = {
      turno_id: valores.turno_id!,
      horno_id: valores.horno_id!,
      categoria_id: valores.categoria_id!,
      producto_id: valores.producto_id!,
      destino: valores.destino,
      unidad_solicitada: valores.unidad_solicitada,
      cantidad_kg: valores.unidad_solicitada === 'kg' ? Number(valores.cantidad_kg) : null,
      cantidad_canastillas:
        valores.unidad_solicitada === 'canastillas' ? Number(valores.cantidad_canastillas) : null,
    };

    this.enviando.set(true);
    const id = this.id();
    const peticion = id
      ? this.ordenes.actualizar(Number(id), datos)
      : this.ordenes.crear(datos);

    peticion.subscribe({
      next: (orden) => {
        this.enviando.set(false);
        this.avisos.exito(id ? 'Orden actualizada.' : `Orden ${orden.numero_orden} creada.`);
        void this.router.navigate(['/ordenes', orden.id]);
      },
      error: () => this.enviando.set(false),
    });
  }
}
