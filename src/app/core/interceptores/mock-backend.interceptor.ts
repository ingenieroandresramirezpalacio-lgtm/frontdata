import { HttpErrorResponse, HttpEvent, HttpHandlerFn, HttpRequest, HttpResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Observable, delay, of, throwError } from 'rxjs';
import { MockBackendService } from '../mock/mock-backend.service';

/**
 * Interceptor que provee la API completa en memoria cuando no hay backend
 * conectado. Permite usar el 100% de la funcionalidad de DATACONTROL.
 */
export function mockBackendInterceptor(
  req: HttpRequest<unknown>,
  _next: HttpHandlerFn,
): Observable<HttpEvent<unknown>> {
  const mock = inject(MockBackendService);
  const url = req.url;
  const method = req.method;

  if (!url.includes('/api/')) {
    return _next(req);
  }

  // --- AUTH ---
  if (url.includes('/auth/login') && method === 'POST') {
    return of(new HttpResponse({ status: 200, body: mock.login(req.body as any) })).pipe(
      delay(80),
    );
  }

  if (url.includes('/auth/yo') && method === 'GET') {
    return of(new HttpResponse({ status: 200, body: mock.yo() })).pipe(delay(50));
  }

  if (url.includes('/auth/cambiar-password') && method === 'POST') {
    return of(new HttpResponse({ status: 200, body: { detail: 'Contraseña actualizada' } })).pipe(
      delay(80),
    );
  }

  // --- CATALOGOS: CATEGORIAS ---
  if (url.match(/\/catalogos\/categorias\/\d+$/)) {
    const id = Number(url.split('/').pop());
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.actualizarCategoria(id, req.body as any) }));
    }
    if (method === 'DELETE') {
      mock.eliminarCategoria(id);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  if (url.endsWith('/catalogos/categorias')) {
    if (method === 'GET') {
      const soloActivas = req.params.get('solo_activas') === 'true';
      return of(new HttpResponse({ status: 200, body: mock.listarCategorias(soloActivas) }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearCategoria(req.body as any) }));
    }
  }

  // --- CATALOGOS: SABORES ---
  if (url.match(/\/catalogos\/sabores\/\d+$/)) {
    const id = Number(url.split('/').pop());
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.actualizarSabor(id, req.body as any) }));
    }
    if (method === 'DELETE') {
      mock.eliminarSabor(id);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  if (url.endsWith('/catalogos/sabores')) {
    if (method === 'GET') {
      const soloActivos = req.params.get('solo_activos') === 'true';
      return of(new HttpResponse({ status: 200, body: mock.listarSabores(soloActivos) }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearSabor(req.body as any) }));
    }
  }

  // --- CATALOGOS: TIPOS DESPERDICIO ---
  if (url.match(/\/catalogos\/tipos-desperdicio\/\d+$/)) {
    const id = Number(url.split('/').pop());
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.actualizarTipoDesperdicio(id, req.body as any) }));
    }
    if (method === 'DELETE') {
      mock.eliminarTipoDesperdicio(id);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  if (url.endsWith('/catalogos/tipos-desperdicio')) {
    if (method === 'GET') {
      const soloActivos = req.params.get('solo_activos') === 'true';
      return of(new HttpResponse({ status: 200, body: mock.listarTiposDesperdicio(soloActivos) }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearTipoDesperdicio(req.body as any) }));
    }
  }

  // --- CATALOGOS: TURNOS ---
  if (url.match(/\/catalogos\/turnos\/\d+$/)) {
    const id = Number(url.split('/').pop());
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.actualizarTurno(id, req.body as any) }));
    }
    if (method === 'DELETE') {
      mock.eliminarTurno(id);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  if (url.endsWith('/catalogos/turnos')) {
    if (method === 'GET') {
      const soloActivos = req.params.get('solo_activos') === 'true';
      return of(new HttpResponse({ status: 200, body: mock.listarTurnos(soloActivos) }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearTurno(req.body as any) }));
    }
  }

  // --- CATALOGOS: HORNOS ---
  if (url.match(/\/catalogos\/hornos\/\d+$/)) {
    const id = Number(url.split('/').pop());
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.actualizarHorno(id, req.body as any) }));
    }
    if (method === 'DELETE') {
      mock.eliminarHorno(id);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  if (url.endsWith('/catalogos/hornos')) {
    if (method === 'GET') {
      const soloActivos = req.params.get('solo_activos') === 'true';
      return of(new HttpResponse({ status: 200, body: mock.listarHornos(soloActivos) }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearHorno(req.body as any) }));
    }
  }

  // --- CATALOGOS: PRODUCTOS ---
  if (url.match(/\/catalogos\/productos\/\d+$/)) {
    const id = Number(url.split('/').pop());
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.actualizarProducto(id, req.body as any) }));
    }
    if (method === 'DELETE') {
      mock.eliminarProducto(id);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  if (url.endsWith('/catalogos/productos')) {
    if (method === 'GET') {
      const soloActivos = req.params.get('solo_activos') === 'true';
      return of(new HttpResponse({ status: 200, body: mock.listarProductos(soloActivos) }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearProducto(req.body as any) }));
    }
  }

  // --- CATALOGOS: CONFIGURACION ---
  if (url.includes('/catalogos/configuracion')) {
    if (method === 'GET') {
      return of(new HttpResponse({ status: 200, body: mock.verConfiguracion() }));
    }
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.guardarConfiguracion(req.body as any) }));
    }
  }

  // --- CATALOGOS: DENSIDAD ACEITE ---
  if (url.includes('/catalogos/densidad-aceite/vigentes')) {
    return of(new HttpResponse({ status: 200, body: mock.densidadesVigentes() }));
  }

  if (url.includes('/catalogos/densidad-aceite')) {
    if (method === 'GET') {
      const hornoId = req.params.get('horno_id') ? Number(req.params.get('horno_id')) : undefined;
      return of(new HttpResponse({ status: 200, body: mock.listarMuestrasDensidad(hornoId) }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.registrarMuestraDensidad(req.body as any) }));
    }
  }

  // --- USUARIOS ---
  if (url.includes('/usuarios/supervisores')) {
    return of(new HttpResponse({ status: 200, body: mock.supervisores() }));
  }

  if (url.includes('/usuarios/roles')) {
    return of(new HttpResponse({ status: 200, body: mock.rolesUsuario() }));
  }

  if (url.match(/\/usuarios\/\d+$/)) {
    const id = Number(url.split('/').pop());
    if (method === 'GET') {
      return of(new HttpResponse({ status: 200, body: mock.detalleUsuario(id) }));
    }
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.actualizarUsuario(id, req.body as any) }));
    }
    if (method === 'DELETE') {
      mock.eliminarUsuario(id);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  if (url.endsWith('/usuarios')) {
    if (method === 'GET') {
      return of(new HttpResponse({ status: 200, body: mock.listarUsuarios() }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearUsuario(req.body as any) }));
    }
  }

  // --- REGISTROS HORNO SUB-ROUTES ---
  const matchRegHorno = url.match(/\/ordenes\/(\d+)\/registros-horno(?:\/(\d+))?$/);
  if (matchRegHorno) {
    const ordenId = Number(matchRegHorno[1]);
    const regId = matchRegHorno[2] ? Number(matchRegHorno[2]) : undefined;
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearRegistroHorno(ordenId, req.body as any) }));
    }
    if (method === 'PUT' && regId) {
      return of(new HttpResponse({ status: 200, body: mock.actualizarRegistroHorno(ordenId, regId, req.body as any) }));
    }
    if (method === 'DELETE' && regId) {
      mock.eliminarRegistroHorno(ordenId, regId);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  // --- RECEPCIONES SABORIZADO SUB-ROUTES ---
  const matchRecep = url.match(/\/ordenes\/(\d+)\/recepciones(?:\/(\d+))?$/);
  if (matchRecep) {
    const ordenId = Number(matchRecep[1]);
    const recId = matchRecep[2] ? Number(matchRecep[2]) : undefined;
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearRecepcion(ordenId, req.body as any) }));
    }
    if (method === 'PUT' && recId) {
      return of(new HttpResponse({ status: 200, body: mock.actualizarRecepcion(ordenId, recId, req.body as any) }));
    }
    if (method === 'DELETE' && recId) {
      mock.eliminarRecepcion(ordenId, recId);
      return of(new HttpResponse({ status: 200, body: undefined }));
    }
  }

  // --- ORDENES ACTIONS ---
  if (url.match(/\/ordenes\/\d+\/iniciar$/) && method === 'POST') {
    const id = Number(url.split('/')[url.split('/').length - 2]);
    return of(new HttpResponse({ status: 200, body: mock.iniciarOrden(id) }));
  }

  if (url.match(/\/ordenes\/\d+\/finalizar$/) && method === 'POST') {
    const id = Number(url.split('/')[url.split('/').length - 2]);
    return of(new HttpResponse({ status: 200, body: mock.finalizarOrden(id) }));
  }

  if (url.match(/\/ordenes\/\d+\/cancelar$/) && method === 'POST') {
    const id = Number(url.split('/')[url.split('/').length - 2]);
    return of(new HttpResponse({ status: 200, body: mock.cancelarOrden(id) }));
  }

  // --- ORDENES CRUD ---
  if (url.match(/\/ordenes\/\d+$/)) {
    const id = Number(url.split('/').pop());
    if (method === 'GET') {
      return of(new HttpResponse({ status: 200, body: mock.detalleOrden(id) }));
    }
    if (method === 'PUT') {
      return of(new HttpResponse({ status: 200, body: mock.actualizarOrden(id, req.body as any) }));
    }
    if (method === 'DELETE') {
      return of(new HttpResponse({ status: 200, body: mock.eliminarOrden(id) }));
    }
  }

  if (url.endsWith('/ordenes') || url.includes('/ordenes?')) {
    if (method === 'GET') {
      const estado = req.params.get('estado') as any;
      const soloPropias = req.params.get('solo_propias') === 'true';
      return of(new HttpResponse({ status: 200, body: mock.listarOrdenes({ estado, soloPropias }) }));
    }
    if (method === 'POST') {
      return of(new HttpResponse({ status: 201, body: mock.crearOrden(req.body as any) }));
    }
  }

  // --- ANALITICA ---
  if (url.includes('/analitica/indicadores')) {
    return of(new HttpResponse({ status: 200, body: mock.obtenerIndicadores({}) }));
  }

  if (url.includes('/analitica/por-categoria')) {
    return of(new HttpResponse({ status: 200, body: mock.porCategoria({}) }));
  }

  if (url.includes('/analitica/baches')) {
    return of(new HttpResponse({ status: 200, body: mock.baches({}) }));
  }

  if (url.includes('/analitica/exportar.csv')) {
    return of(new HttpResponse({ status: 200, body: mock.exportar('csv') }));
  }

  if (url.includes('/analitica/exportar.xlsx')) {
    return of(new HttpResponse({ status: 200, body: mock.exportar('xlsx') }));
  }

  return _next(req);
}
