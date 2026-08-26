import { DatePipe, DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

import { Horno, ItemCatalogo, Producto, Turno } from '../../core/modelos/catalogos.model';
import { Usuario } from '../../core/modelos/identidad.model';
import {
  FilaBache,
  FiltrosAnalisis,
  Indicadores,
  IndicadoresCategoria,
} from '../../core/modelos/analitica.model';
import { AnaliticaService } from '../../core/servicios/analitica.service';
import { CatalogosService } from '../../core/servicios/catalogos.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { BotonComponent } from '../../ui/boton.component';
import { CargandoComponent } from '../../ui/cargando.component';
import { GraficaBarrasComponent } from '../../ui/grafica-barras.component';
import { IndicadorComponent } from '../../ui/indicador.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/**
 * Pantalla de Analisis: indicadores de la planta con filtros, un cuadro
 * por categoria, el detalle tanda por tanda y la exportacion a CSV/Excel.
 */
@Component({
  selector: 'app-analisis',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    ReactiveFormsModule,
    DatePipe,
    DecimalPipe,
    TarjetaComponent,
    BotonComponent,
    CargandoComponent,
    IndicadorComponent,
    GraficaBarrasComponent,
  ],
  template: `
    <div class="space-y-6">
      <header>
        <h1 class="text-2xl font-bold text-slate-800">Análisis</h1>
        <p class="mt-1 text-slate-500">
          Los cálculos ignoran lo eliminado y no inventan valores: si a una tanda le falta la
          densidad del aceite, esa parte simplemente no suma.
        </p>
      </header>

      <!-- Filtros -->
      <app-tarjeta titulo="Filtros">
        <form [formGroup]="formulario" class="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <label class="etiqueta" for="desde">Desde</label>
            <input id="desde" type="date" class="campo" formControlName="fecha_desde" />
          </div>
          <div>
            <label class="etiqueta" for="hasta">Hasta</label>
            <input id="hasta" type="date" class="campo" formControlName="fecha_hasta" />
          </div>
          <div>
            <label class="etiqueta" for="categoria">Categoría</label>
            <select id="categoria" class="campo" formControlName="categoria_id">
              <option [ngValue]="null">Todas</option>
              @for (categoria of categorias(); track categoria.id) {
                <option [ngValue]="categoria.id">{{ categoria.nombre }}</option>
              }
            </select>
          </div>
          <div>
            <label class="etiqueta" for="producto">Producto</label>
            <select id="producto" class="campo" formControlName="producto_id">
              <option [ngValue]="null">Todos</option>
              @for (producto of productos(); track producto.id) {
                <option [ngValue]="producto.id">{{ producto.nombre_comercial }}</option>
              }
            </select>
          </div>
          <div>
            <label class="etiqueta" for="horno">Horno</label>
            <select id="horno" class="campo" formControlName="horno_id">
              <option [ngValue]="null">Todos</option>
              @for (horno of hornos(); track horno.id) {
                <option [ngValue]="horno.id">{{ horno.nombre }}</option>
              }
            </select>
          </div>
          <div>
            <label class="etiqueta" for="turno">Turno</label>
            <select id="turno" class="campo" formControlName="turno_id">
              <option [ngValue]="null">Todos</option>
              @for (turno of turnos(); track turno.id) {
                <option [ngValue]="turno.id">{{ turno.nombre }}</option>
              }
            </select>
          </div>
          <div>
            <label class="etiqueta" for="sabor">Sabor</label>
            <select id="sabor" class="campo" formControlName="sabor_id">
              <option [ngValue]="null">Todos</option>
              @for (sabor of sabores(); track sabor.id) {
                <option [ngValue]="sabor.id">{{ sabor.nombre }}</option>
              }
            </select>
          </div>
          <div>
            <label class="etiqueta" for="supervisor">Supervisor</label>
            <select id="supervisor" class="campo" formControlName="supervisor_id">
              <option [ngValue]="null">Todos</option>
              @for (supervisor of supervisores(); track supervisor.id) {
                <option [ngValue]="supervisor.id">{{ supervisor.nombre_completo }}</option>
              }
            </select>
          </div>

          <div class="flex flex-wrap gap-3 sm:col-span-2 lg:col-span-4">
            <app-boton (click)="consultar()" [cargando]="consultando()">Aplicar filtros</app-boton>
            <app-boton variante="secundario" (click)="limpiar()">Limpiar</app-boton>
            <app-boton variante="secundario" (click)="exportar('csv')">Exportar CSV</app-boton>
            <app-boton variante="secundario" (click)="exportar('xlsx')">Exportar Excel</app-boton>
          </div>
        </form>
      </app-tarjeta>

      @if (cargando()) {
        <app-cargando texto="Calculando indicadores…" />
      } @else if (indicadores(); as datos) {
        <!-- Totales -->
        <div class="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <app-indicador nombre="Órdenes" [valor]="datos.numero_ordenes" />
          <app-indicador nombre="Papa cruda" [valor]="datos.kg_crudos" unidad="kg" />
          <app-indicador nombre="Papa frita" [valor]="datos.kg_papa_frita" unidad="kg" />
          <app-indicador nombre="Aceite consumido" [valor]="datos.kg_aceite" unidad="kg" />
          <app-indicador
            nombre="Rendimiento"
            [valor]="datos.rendimiento_porcentaje"
            unidad="%"
            faltante="Faltan datos de horno o saborizado"
          />
          <app-indicador
            nombre="Absorción de aceite"
            [valor]="datos.porcentaje_absorcion_aceite"
            unidad="%"
            faltante="Falta densidad o papa frita"
          />
          <app-indicador
            nombre="Aceite por bulto"
            [valor]="datos.aceite_por_bulto"
            unidad="kg"
            faltante="Faltan bultos o densidad"
          />
          <app-indicador nombre="Desperdicio" [valor]="datos.kg_desperdicio" unidad="kg" />
        </div>

        <!-- Graficas -->
        <div class="grid gap-4 lg:grid-cols-2">
          <app-tarjeta titulo="Producción por horno">
            <app-grafica-barras [datos]="datos.por_horno" />
          </app-tarjeta>
          <app-tarjeta titulo="Producción por turno">
            <app-grafica-barras [datos]="datos.por_turno" />
          </app-tarjeta>
          <app-tarjeta titulo="Producción por producto (top 10)">
            <app-grafica-barras [datos]="datos.por_producto" />
          </app-tarjeta>
          <app-tarjeta titulo="Desperdicio por tipo">
            <app-grafica-barras [datos]="datos.por_tipo_desperdicio" />
          </app-tarjeta>
        </div>

        <!-- Un cuadro por categoria -->
        @if (porCategoria().length > 0) {
          <div class="grid gap-4 lg:grid-cols-2">
            @for (categoria of porCategoria(); track categoria.categoria_id) {
              <app-tarjeta
                [titulo]="categoria.categoria_nombre"
                [subtitulo]="categoria.numero_ordenes + ' orden(es)'"
              >
                <div class="grid grid-cols-2 gap-3">
                  <app-indicador nombre="Papa cruda" [valor]="categoria.kg_crudos" unidad="kg" />
                  <app-indicador nombre="Papa frita" [valor]="categoria.kg_papa_frita" unidad="kg" />
                  <app-indicador
                    nombre="Rendimiento"
                    [valor]="categoria.rendimiento_porcentaje"
                    unidad="%"
                    faltante="Sin datos suficientes"
                  />
                  <app-indicador
                    nombre="Absorción"
                    [valor]="categoria.porcentaje_absorcion_aceite"
                    unidad="%"
                    faltante="Sin datos suficientes"
                  />
                </div>
                @if (categoria.sabores_usados.length > 0) {
                  <div class="mt-4">
                    <p class="mb-2 text-sm font-semibold text-slate-600">Sabores usados</p>
                    <app-grafica-barras [datos]="categoria.sabores_usados" />
                  </div>
                }
              </app-tarjeta>
            }
          </div>
        }

        <!-- Detalle por tanda -->
        <app-tarjeta
          titulo="Detalle por tanda de horno"
          subtitulo="Los kg de papa frita se registran por orden completa: si una orden tuvo varias tandas, cada fila usa el total de la orden."
          [sinRelleno]="true"
        >
          @if (baches().length === 0) {
            <p class="px-5 py-8 text-center text-sm text-slate-400">
              No hay tandas para estos filtros.
            </p>
          } @else {
            <div class="overflow-x-auto">
              <table class="tabla">
                <thead>
                  <tr>
                    <th>Orden</th>
                    <th>Fecha</th>
                    <th>Horno</th>
                    <th>Producto</th>
                    <th>Bultos</th>
                    <th>Kg crudos</th>
                    <th>Aceite</th>
                    <th>Temp.</th>
                    <th>Rendim.</th>
                    <th>Absorc.</th>
                    <th>Duración</th>
                  </tr>
                </thead>
                <tbody>
                  @for (fila of baches(); track fila.registro_id) {
                    <tr>
                      <td class="font-semibold whitespace-nowrap">{{ fila.numero_orden }}</td>
                      <td class="whitespace-nowrap">{{ fila.fecha | date: 'dd/MM/yyyy' }}</td>
                      <td class="whitespace-nowrap">{{ fila.horno }}</td>
                      <td>{{ fila.producto }}</td>
                      <td class="tabular-nums">{{ fila.cantidad_bultos | number: '1.0-2' }}</td>
                      <td class="tabular-nums">{{ fila.kg_crudos | number: '1.0-2' }}</td>
                      <td class="tabular-nums">
                        {{ fila.kg_aceite !== null ? (fila.kg_aceite | number: '1.0-2') : '—' }}
                      </td>
                      <td class="tabular-nums">
                        {{
                          fila.temperatura_aceite_c !== null
                            ? (fila.temperatura_aceite_c | number: '1.0-1')
                            : '—'
                        }}
                      </td>
                      <td class="tabular-nums">
                        {{
                          fila.rendimiento_porcentaje !== null
                            ? (fila.rendimiento_porcentaje | number: '1.0-2') + '%'
                            : '—'
                        }}
                      </td>
                      <td class="tabular-nums">
                        {{
                          fila.porcentaje_absorcion_aceite !== null
                            ? (fila.porcentaje_absorcion_aceite | number: '1.0-2') + '%'
                            : '—'
                        }}
                      </td>
                      <td class="tabular-nums">{{ fila.duracion_horas | number: '1.0-2' }} h</td>
                    </tr>
                  }
                </tbody>
              </table>
            </div>
          }
        </app-tarjeta>
      }
    </div>
  `,
})
export class AnalisisPage {
  private readonly fb = inject(FormBuilder);
  private readonly analitica = inject(AnaliticaService);
  private readonly catalogos = inject(CatalogosService);
  private readonly avisos = inject(NotificacionesService);

  protected readonly cargando = signal(true);
  protected readonly consultando = signal(false);

  protected readonly indicadores = signal<Indicadores | null>(null);
  protected readonly porCategoria = signal<IndicadoresCategoria[]>([]);
  protected readonly baches = signal<FilaBache[]>([]);

  protected readonly categorias = signal<ItemCatalogo[]>([]);
  protected readonly sabores = signal<ItemCatalogo[]>([]);
  protected readonly productos = signal<Producto[]>([]);
  protected readonly hornos = signal<Horno[]>([]);
  protected readonly turnos = signal<Turno[]>([]);
  protected readonly supervisores = signal<Usuario[]>([]);

  protected readonly formulario = this.fb.group({
    fecha_desde: this.fb.control<string | null>(null),
    fecha_hasta: this.fb.control<string | null>(null),
    categoria_id: this.fb.control<number | null>(null),
    producto_id: this.fb.control<number | null>(null),
    horno_id: this.fb.control<number | null>(null),
    turno_id: this.fb.control<number | null>(null),
    sabor_id: this.fb.control<number | null>(null),
    supervisor_id: this.fb.control<number | null>(null),
  });

  constructor() {
    forkJoin({
      categorias: this.catalogos.listarCategorias(),
      sabores: this.catalogos.listarSabores(),
      productos: this.catalogos.listarProductos(),
      hornos: this.catalogos.listarHornos(),
      turnos: this.catalogos.listarTurnos(),
      supervisores: this.analitica.supervisores(),
    }).subscribe({
      next: (datos) => {
        this.categorias.set(datos.categorias);
        this.sabores.set(datos.sabores);
        this.productos.set(datos.productos);
        this.hornos.set(datos.hornos);
        this.turnos.set(datos.turnos);
        this.supervisores.set(datos.supervisores);
      },
    });

    this.consultar();
  }

  private filtros(): FiltrosAnalisis {
    return this.formulario.getRawValue() as FiltrosAnalisis;
  }

  protected consultar(): void {
    const filtros = this.filtros();
    this.consultando.set(true);
    forkJoin({
      indicadores: this.analitica.indicadores(filtros),
      porCategoria: this.analitica.porCategoria(filtros),
      baches: this.analitica.baches(filtros),
    }).subscribe({
      next: ({ indicadores, porCategoria, baches }) => {
        this.indicadores.set(indicadores);
        this.porCategoria.set(porCategoria);
        this.baches.set(baches);
        this.cargando.set(false);
        this.consultando.set(false);
      },
      error: () => {
        this.cargando.set(false);
        this.consultando.set(false);
      },
    });
  }

  protected limpiar(): void {
    this.formulario.reset();
    this.consultar();
  }

  protected exportar(formato: 'csv' | 'xlsx'): void {
    this.analitica.exportar(this.filtros(), formato).subscribe({
      next: (archivo) => {
        // La descarga se arma en el navegador porque la peticion viaja con
        // el token de sesion: un enlace normal no podria autenticarse.
        const url = URL.createObjectURL(archivo);
        const enlace = document.createElement('a');
        enlace.href = url;
        enlace.download = `datacontrol_${new Date().toISOString().slice(0, 10)}.${formato}`;
        enlace.click();
        URL.revokeObjectURL(url);
        this.avisos.exito('Archivo generado.');
      },
    });
  }
}
