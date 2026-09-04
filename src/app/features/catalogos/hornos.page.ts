import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { forkJoin } from 'rxjs';

import type { Horno, HornoGuardar, ItemCatalogo } from '../../core/modelos/catalogos.model';
import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { ConfirmarComponent } from '../../ui/confirmar.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Hornos: que categorias puede producir cada uno, si sirve para
 * exportacion y como esta calibrado su tanque de aceite.
 *
 * La calibracion es lo que permite convertir los centimetros que mide el
 * operario en litros, y de ahi (con la densidad) en kilos de aceite.
 */
@Component({
  selector: 'app-hornos',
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
        <a routerLink="/catalogos" class="text-sm font-semibold text-marca-700 hover:underline"
          >← Volver a catálogos</a
        >
        <h1 class="mt-2 text-2xl font-bold text-slate-800">Hornos</h1>
      </header>

      <app-tarjeta [titulo]="editando() ? 'Corregir horno' : 'Agregar horno'">
        <form [formGroup]="formulario" (ngSubmit)="guardar()" class="space-y-5">
          <div class="grid gap-4 sm:grid-cols-2">
            <div>
              <label class="etiqueta" for="nombre">Nombre</label>
              <input id="nombre" type="text" class="campo" formControlName="nombre" />
            </div>
            <div>
              <label class="etiqueta" for="tipo_aceite">Tipo de aceite</label>
              <input
                id="tipo_aceite"
                type="text"
                class="campo"
                formControlName="tipo_aceite"
                placeholder="LS, Palma…"
              />
            </div>
          </div>

          <fieldset class="rounded-lg border border-slate-200 p-4">
            <legend class="px-1 text-sm font-semibold text-slate-700">
              Categorías que puede producir
            </legend>
            <div class="flex flex-wrap gap-3">
              @for (categoria of categorias(); track categoria.id) {
                <label class="flex items-center gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    class="h-4 w-4"
                    [checked]="categoriasElegidas().includes(categoria.id)"
                    (change)="alternarCategoria(categoria.id)"
                  />
                  {{ categoria.nombre }}
                </label>
              }
            </div>
          </fieldset>

          <fieldset class="rounded-lg border border-slate-200 p-4">
            <legend class="px-1 text-sm font-semibold text-slate-700">
              Calibración del tanque de aceite
            </legend>
            <div class="grid gap-4 sm:grid-cols-2">
              <div>
                <label class="etiqueta" for="diametro">Diámetro del tanque (cm)</label>
                <input
                  id="diametro"
                  type="number"
                  inputmode="decimal"
                  step="0.01"
                  min="0"
                  class="campo"
                  formControlName="tanque_diametro_cm"
                />
                <p class="ayuda">La app estima los litros por cm asumiendo un cilindro.</p>
              </div>
              <div>
                <label class="etiqueta" for="litros_cm">Litros por cm (medición real)</label>
                <input
                  id="litros_cm"
                  type="number"
                  inputmode="decimal"
                  step="0.0001"
                  min="0"
                  class="campo"
                  formControlName="litros_por_cm_manual"
                />
                <p class="ayuda">Si lo llenas, este valor manda sobre el diámetro.</p>
              </div>
            </div>
          </fieldset>

          <div class="flex flex-wrap items-center gap-5">
            <label class="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" formControlName="apto_exportacion" class="h-4 w-4" />
              Apto para exportación
            </label>
            <label class="flex items-center gap-2 text-sm font-medium">
              <input type="checkbox" formControlName="activo" class="h-4 w-4" />
              Activo
            </label>
          </div>

          <div class="flex flex-wrap gap-3">
            <app-boton tipo="submit" [cargando]="enviando()">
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
          <app-cargando />
        } @else {
          <div class="overflow-x-auto">
            <table class="tabla">
              <thead>
                <tr>
                  <th>Horno</th>
                  <th>Categorías</th>
                  <th>Aceite</th>
                  <th>Litros/cm</th>
                  <th>Estado</th>
                  <th class="text-right">Acciones</th>
                </tr>
              </thead>
              <tbody>
                @for (horno of hornos(); track horno.id) {
                  <tr>
                    <td class="font-medium text-slate-800">
                      {{ horno.nombre }}
                      @if (horno.apto_exportacion) {
                        <span class="block text-xs font-semibold text-sky-700">Exportación</span>
                      }
                    </td>
                    <td>
                      @for (categoria of horno.categorias; track categoria.id) {
                        <span class="block text-sm">{{ categoria.nombre }}</span>
                      } @empty {
                        <span class="text-slate-400">—</span>
                      }
                    </td>
                    <td>{{ horno.tipo_aceite || '—' }}</td>
                    <td class="tabular-nums">
                      @if (horno.litros_por_cm !== null) {
                        {{ horno.litros_por_cm | number: '1.0-4' }}
                      } @else {
                        <span class="text-amber-700" title="Sin esto no se calculan los kg de aceite"
                          >Sin calibrar</span
                        >
                      }
                    </td>
                    <td>
                      @if (horno.activo) {
                        <span class="text-emerald-700">Activo</span>
                      } @else {
                        <span class="text-slate-400">Inactivo</span>
                      }
                    </td>
                    <td class="space-x-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        class="font-semibold text-marca-700 hover:underline"
                        (click)="editar(horno)"
                      >
                        Corregir
                      </button>
                      <button
                        type="button"
                        class="font-semibold text-red-600 hover:underline"
                        (click)="aEliminar.set(horno)"
                      >
                        Eliminar
                      </button>
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="6" class="px-5 py-8 text-center text-slate-400">
                      No hay hornos configurados.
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
      [titulo]="'¿Eliminar ' + (aEliminar()?.nombre ?? '') + '?'"
      mensaje="Solo se puede eliminar si no tiene órdenes ni muestras de densidad. Si ya tiene datos, desactívalo."
      textoConfirmar="Sí, eliminar"
      [peligroso]="true"
      (confirmado)="eliminar()"
      (cancelado)="aEliminar.set(null)"
    />
  `,
})
export class HornosPage {
  private readonly fb = inject(FormBuilder);
  private readonly catalogos = inject(CatalogosService);
  private readonly avisos = inject(NotificacionesService);

  protected readonly cargando = signal(true);
  protected readonly enviando = signal(false);
  protected readonly hornos = signal<Horno[]>([]);
  protected readonly categorias = signal<ItemCatalogo[]>([]);
  protected readonly categoriasElegidas = signal<number[]>([]);
  protected readonly editando = signal<Horno | null>(null);
  protected readonly aEliminar = signal<Horno | null>(null);

  protected readonly formulario = this.fb.group({
    nombre: this.fb.nonNullable.control('', Validators.required),
    tipo_aceite: this.fb.control<string | null>(null),
    tanque_diametro_cm: this.fb.control<number | null>(null),
    litros_por_cm_manual: this.fb.control<number | null>(null),
    apto_exportacion: this.fb.nonNullable.control(false),
    activo: this.fb.nonNullable.control(true),
  });

  constructor() {
    this.cargar();
  }

  private cargar(): void {
    this.cargando.set(true);
    forkJoin({
      hornos: this.catalogos.listarHornos(),
      categorias: this.catalogos.listarCategorias(),
    }).subscribe({
      next: ({ hornos, categorias }) => {
        this.hornos.set(hornos);
        this.categorias.set(categorias);
        this.cargando.set(false);
      },
      error: () => this.cargando.set(false),
    });
  }

  protected alternarCategoria(id: number): void {
    this.categoriasElegidas.update((elegidas) =>
      elegidas.includes(id) ? elegidas.filter((valor) => valor !== id) : [...elegidas, id],
    );
  }

  protected editar(horno: Horno): void {
    this.editando.set(horno);
    this.categoriasElegidas.set(horno.categorias.map((categoria) => categoria.id));
    this.formulario.setValue({
      nombre: horno.nombre,
      tipo_aceite: horno.tipo_aceite,
      tanque_diametro_cm: horno.tanque_diametro_cm ? Number(horno.tanque_diametro_cm) : null,
      litros_por_cm_manual: horno.litros_por_cm_manual ? Number(horno.litros_por_cm_manual) : null,
      apto_exportacion: horno.apto_exportacion,
      activo: horno.activo,
    });
  }

  protected cancelarEdicion(): void {
    this.editando.set(null);
    this.categoriasElegidas.set([]);
    this.formulario.reset({ nombre: '', apto_exportacion: false, activo: true });
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const valores = this.formulario.getRawValue();
    const datos: HornoGuardar = {
      nombre: valores.nombre,
      activo: valores.activo,
      tipo_aceite: valores.tipo_aceite || null,
      apto_exportacion: valores.apto_exportacion,
      tanque_diametro_cm: valores.tanque_diametro_cm ? Number(valores.tanque_diametro_cm) : null,
      litros_por_cm_manual: valores.litros_por_cm_manual
        ? Number(valores.litros_por_cm_manual)
        : null,
      categoria_ids: this.categoriasElegidas(),
    };

    const editando = this.editando();
    this.enviando.set(true);
    const peticion = editando
      ? this.catalogos.actualizarHorno(editando.id, datos)
      : this.catalogos.crearHorno(datos);

    peticion.subscribe({
      next: () => {
        this.enviando.set(false);
        this.avisos.exito(editando ? 'Horno actualizado.' : 'Horno agregado.');
        this.cancelarEdicion();
        this.cargar();
      },
      error: () => this.enviando.set(false),
    });
  }

  protected eliminar(): void {
    const horno = this.aEliminar();
    this.aEliminar.set(null);
    if (!horno) {
      return;
    }
    this.catalogos.eliminarHorno(horno.id).subscribe(() => {
      this.avisos.exito(`"${horno.nombre}" eliminado.`);
      this.cargar();
    });
  }
}
