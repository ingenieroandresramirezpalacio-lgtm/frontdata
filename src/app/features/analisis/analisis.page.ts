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
      <header class="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 class="text-2xl sm:text-3xl font-extrabold tracking-tight text-slate-900">Métricas & Análisis KPI</h1>
          <p class="mt-1 text-sm text-slate-500 font-medium max-w-2xl">
            Indicadores de rendimiento, absorción de aceite, balance de masa y desperdicios calculados sobre datos reales de planta.
          </p>
        </div>
        <div class="flex items-center gap-2">
          <app-boton variante="secundario" (click)="exportar('csv')">
            <span class="flex items-center gap-1.5">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" /></svg>
              CSV
            </span>
          </app-boton>
          <app-boton variante="acento" (click)="exportar('xlsx')">
            <span class="flex items-center gap-1.5">
              <svg class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg>
              Excel (.xlsx)
            </span>
          </app-boton>
        </div>
      </header>

      <!-- Filtros -->
      <app-tarjeta titulo="Filtros de Análisis">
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

          <div class="flex flex-wrap items-center gap-3 sm:col-span-2 lg:col-span-4 pt-2 border-t border-slate-100">
            <app-boton (click)="consultar()" [cargando]="consultando()">
              Aplicar Filtros
            </app-boton>
            <app-boton variante="secundario" (click)="limpiar()">
              Limpiar Filtros
            </app-boton>
          </div>
        </form>
      </app-tarjeta>

      @if (cargando()) {
        <app-cargando texto="Calculando indicadores consolidados…" />
      } @else if (indicadores(); as datos) {
        <!-- Totales KPIs con tonos -->
        <div class="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          <app-indicador nombre="Órdenes Procesadas" [valor]="datos.numero_ordenes" tono="neutral" />
          <app-indicador nombre="Materia Prima (Cruda)" [valor]="datos.kg_crudos" unidad="kg" tono="marca" />
          <app-indicador nombre="Producto Terminado (Frita)" [valor]="datos.kg_papa_frita" unidad="kg" tono="verde" />
          <app-indicador nombre="Aceite Consumido" [valor]="datos.kg_aceite" unidad="kg" tono="ambar" />
          <app-indicador
            nombre="Rendimiento Global"
            [valor]="datos.rendimiento_porcentaje"
            unidad="%"
            tono="verde"
            faltante="Faltan datos de horno o saborizado"
          />
          <app-indicador
            nombre="Absorción de Aceite"
            [valor]="datos.porcentaje_absorcion_aceite"
            unidad="%"
            tono="ambar"
            faltante="Falta densidad o papa frita"
          />
          <app-indicador
            nombre="Aceite por Bulto"
            [valor]="datos.aceite_por_bulto"
            unidad="kg"
            tono="azul"
            faltante="Faltan bultos o densidad"
          />
          <app-indicador nombre="Desperdicio Total" [valor]="datos.kg_desperdicio" unidad="kg" tono="neutral" />
        </div>

        <!-- Graficas -->
        <div class="grid gap-5 lg:grid-cols-2">
          <app-tarjeta titulo="Producción por Horno" subtitulo="Distribución de kilogramos procesados">
            <app-grafica-barras [datos]="datos.por_horno" />
          </app-tarjeta>
          <app-tarjeta titulo="Producción por Turno" subtitulo="Kilogramos generados por turno de trabajo">
            <app-grafica-barras [datos]="datos.por_turno" />
          </app-tarjeta>
          <app-tarjeta titulo="Top Productos" subtitulo="Los 10 productos con mayor volumen de producción">
            <app-grafica-barras [datos]="datos.por_producto" />
          </app-tarjeta>
          <app-tarjeta titulo="Desperdicio por Tipo" subtitulo="Causas principales de mermas y descartes">
            <app-grafica-barras [datos]="datos.por_tipo_desperdicio" />
          </app-tarjeta>
        </div>

        <!-- Un cuadro por categoria -->
        @if (porCategoria().length > 0) {
          <div class="space-y-3">
            <div>
              <h2 class="text-base font-bold text-slate-900 tracking-tight">Desempeño por Categoría</h2>
              <p class="text-xs text-slate-500 font-medium">Métricas segmentadas por línea de producto</p>
            </div>
            <div class="grid gap-4 lg:grid-cols-2">
              @for (categoria of porCategoria(); track categoria.categoria_id) {
                <app-tarjeta
                  [titulo]="categoria.categoria_nombre"
                  [subtitulo]="categoria.numero_ordenes + ' orden(es) registrada(s)'"
                >
                  <div class="grid grid-cols-2 gap-3">
                    <app-indicador nombre="Cruda" [valor]="categoria.kg_crudos" unidad="kg" tono="marca" />
                    <app-indicador nombre="Frita" [valor]="categoria.kg_papa_frita" unidad="kg" tono="verde" />
                    <app-indicador
                      nombre="Rendimiento"
                      [valor]="categoria.rendimiento_porcentaje"
                      unidad="%"
                      tono="verde"
                      faltante="Sin datos suficientes"
                    />
                    <app-indicador
                      nombre="Absorción"
                      [valor]="categoria.porcentaje_absorcion_aceite"
                      unidad="%"
                      tono="ambar"
                      faltante="Sin datos suficientes"
                    />
                  </div>
                  @if (categoria.sabores_usados.length > 0) {
                    <div class="mt-5 border-t border-slate-100 pt-4">
                      <p class="mb-3 text-xs font-bold text-slate-700 uppercase tracking-wider">Sabores Aplicados</p>
                      <app-grafica-barras [datos]="categoria.sabores_usados" />
                    </div>
                  }
                </app-tarjeta>
              }
            </div>
          </div>
        }

        <!-- Detalle por tanda -->
        <app-tarjeta
          titulo="Detalle por tanda de horno"
          subtitulo="Registro cronológico y parámetros operativos por cada bache procesado"
          [sinRelleno]="true"
        >
          @if (baches().length === 0) {
            <p class="px-5 py-8 text-center text-sm text-slate-400">
              No hay tandas registradas para estos filtros.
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
                    <tr class="hover:bg-slate-50/70 transition-colors">
                      <td class="font-mono font-bold text-xs whitespace-nowrap text-slate-900">#{{ fila.numero_orden }}</td>
                      <td class="whitespace-nowrap font-mono text-xs text-slate-600">{{ fila.fecha | date: 'dd/MM/yyyy' }}</td>
                      <td class="whitespace-nowrap text-xs font-semibold text-slate-700">{{ fila.horno }}</td>
                      <td class="font-medium text-slate-800">{{ fila.producto }}</td>
                      <td class="tabular-nums font-mono text-xs text-slate-700">{{ fila.cantidad_bultos | number: '1.0-2' }}</td>
                      <td class="tabular-nums font-mono font-semibold text-xs text-slate-900">{{ fila.kg_crudos | number: '1.0-2' }}</td>
                      <td class="tabular-nums font-mono text-xs text-slate-700">
                        {{ fila.kg_aceite !== null ? (fila.kg_aceite | number: '1.0-2') : '—' }}
                      </td>
                      <td class="tabular-nums font-mono text-xs text-slate-700">
                        {{
                          fila.temperatura_aceite_c !== null
                            ? (fila.temperatura_aceite_c | number: '1.0-1') + '°C'
                            : '—'
                        }}
                      </td>
                      <td class="tabular-nums font-mono font-bold text-xs text-emerald-700">
                        {{
                          fila.rendimiento_porcentaje !== null
                            ? (fila.rendimiento_porcentaje | number: '1.0-2') + '%'
                            : '—'
                        }}
                      </td>
                      <td class="tabular-nums font-mono text-xs text-amber-700">
                        {{
                          fila.porcentaje_absorcion_aceite !== null
                            ? (fila.porcentaje_absorcion_aceite | number: '1.0-2') + '%'
                            : '—'
                        }}
                      </td>
                      <td class="tabular-nums font-mono text-xs text-slate-600">{{ fila.duracion_horas | number: '1.0-2' }} h</td>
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
