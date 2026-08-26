import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';

import { environment } from '../../../environments/environment';
import {
  CatalogoGuardar,
  ConfiguracionPlanta,
  DensidadVigente,
  Horno,
  HornoGuardar,
  ItemCatalogo,
  MuestraDensidad,
  Producto,
  ProductoGuardar,
  Turno,
  TurnoGuardar,
} from '../modelos/catalogos.model';

/** Acceso a /api/v1/catalogos. Solo habla con la API: no decide nada. */
@Injectable({ providedIn: 'root' })
export class CatalogosService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiUrl}/catalogos`;

  // --- Categorias, sabores y tipos de desperdicio comparten forma ---------

  listarCategorias(soloActivas = false): Observable<ItemCatalogo[]> {
    return this.http.get<ItemCatalogo[]>(`${this.base}/categorias`, {
      params: { solo_activas: soloActivas },
    });
  }

  crearCategoria(datos: CatalogoGuardar): Observable<ItemCatalogo> {
    return this.http.post<ItemCatalogo>(`${this.base}/categorias`, datos);
  }

  actualizarCategoria(id: number, datos: CatalogoGuardar): Observable<ItemCatalogo> {
    return this.http.put<ItemCatalogo>(`${this.base}/categorias/${id}`, datos);
  }

  eliminarCategoria(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/categorias/${id}`);
  }

  listarSabores(soloActivos = false): Observable<ItemCatalogo[]> {
    return this.http.get<ItemCatalogo[]>(`${this.base}/sabores`, {
      params: { solo_activos: soloActivos },
    });
  }

  crearSabor(datos: CatalogoGuardar): Observable<ItemCatalogo> {
    return this.http.post<ItemCatalogo>(`${this.base}/sabores`, datos);
  }

  actualizarSabor(id: number, datos: CatalogoGuardar): Observable<ItemCatalogo> {
    return this.http.put<ItemCatalogo>(`${this.base}/sabores/${id}`, datos);
  }

  eliminarSabor(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/sabores/${id}`);
  }

  listarTiposDesperdicio(soloActivos = false): Observable<ItemCatalogo[]> {
    return this.http.get<ItemCatalogo[]>(`${this.base}/tipos-desperdicio`, {
      params: { solo_activos: soloActivos },
    });
  }

  crearTipoDesperdicio(datos: CatalogoGuardar): Observable<ItemCatalogo> {
    return this.http.post<ItemCatalogo>(`${this.base}/tipos-desperdicio`, datos);
  }

  actualizarTipoDesperdicio(id: number, datos: CatalogoGuardar): Observable<ItemCatalogo> {
    return this.http.put<ItemCatalogo>(`${this.base}/tipos-desperdicio/${id}`, datos);
  }

  eliminarTipoDesperdicio(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/tipos-desperdicio/${id}`);
  }

  // --- Turnos -------------------------------------------------------------

  listarTurnos(soloActivos = false): Observable<Turno[]> {
    return this.http.get<Turno[]>(`${this.base}/turnos`, {
      params: { solo_activos: soloActivos },
    });
  }

  crearTurno(datos: TurnoGuardar): Observable<Turno> {
    return this.http.post<Turno>(`${this.base}/turnos`, datos);
  }

  actualizarTurno(id: number, datos: TurnoGuardar): Observable<Turno> {
    return this.http.put<Turno>(`${this.base}/turnos/${id}`, datos);
  }

  eliminarTurno(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/turnos/${id}`);
  }

  // --- Hornos -------------------------------------------------------------

  listarHornos(soloActivos = false): Observable<Horno[]> {
    return this.http.get<Horno[]>(`${this.base}/hornos`, {
      params: { solo_activos: soloActivos },
    });
  }

  crearHorno(datos: HornoGuardar): Observable<Horno> {
    return this.http.post<Horno>(`${this.base}/hornos`, datos);
  }

  actualizarHorno(id: number, datos: HornoGuardar): Observable<Horno> {
    return this.http.put<Horno>(`${this.base}/hornos/${id}`, datos);
  }

  eliminarHorno(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/hornos/${id}`);
  }

  // --- Productos ----------------------------------------------------------

  listarProductos(soloActivos = false): Observable<Producto[]> {
    return this.http.get<Producto[]>(`${this.base}/productos`, {
      params: { solo_activos: soloActivos },
    });
  }

  crearProducto(datos: ProductoGuardar): Observable<Producto> {
    return this.http.post<Producto>(`${this.base}/productos`, datos);
  }

  actualizarProducto(id: number, datos: ProductoGuardar): Observable<Producto> {
    return this.http.put<Producto>(`${this.base}/productos/${id}`, datos);
  }

  eliminarProducto(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/productos/${id}`);
  }

  // --- Configuracion de planta -------------------------------------------

  verConfiguracion(): Observable<ConfiguracionPlanta> {
    return this.http.get<ConfiguracionPlanta>(`${this.base}/configuracion`);
  }

  guardarConfiguracion(datos: ConfiguracionPlanta): Observable<ConfiguracionPlanta> {
    return this.http.put<ConfiguracionPlanta>(`${this.base}/configuracion`, datos);
  }

  // --- Densidad del aceite -----------------------------------------------

  densidadesVigentes(): Observable<DensidadVigente[]> {
    return this.http.get<DensidadVigente[]>(`${this.base}/densidad-aceite/vigentes`);
  }

  listarMuestrasDensidad(hornoId?: number): Observable<MuestraDensidad[]> {
    return this.http.get<MuestraDensidad[]>(`${this.base}/densidad-aceite`, {
      params: hornoId ? { horno_id: hornoId } : {},
    });
  }

  registrarMuestraDensidad(datos: {
    horno_id: number;
    fecha: string;
    densidad_kg_por_litro: number;
  }): Observable<MuestraDensidad> {
    return this.http.post<MuestraDensidad>(`${this.base}/densidad-aceite`, datos);
  }
}
