import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { catchError, map, of } from 'rxjs';

import { CodigoRol } from '../modelos/identidad.model';
import { AuthService } from '../servicios/auth.service';
import { NotificacionesService } from '../servicios/notificaciones.service';

/**
 * Deja pasar solo si hay sesion. Si hay token guardado pero todavia no se
 * cargo el usuario (por ejemplo, se recargo la pagina con F5), lo pide a
 * la API antes de decidir.
 */
export const sesionGuard: CanActivateFn = (_ruta, estado) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.usuario()) {
    return true;
  }

  if (!auth.hayToken()) {
    return router.createUrlTree(['/entrar'], { queryParams: { volverA: estado.url } });
  }

  return auth.recuperarSesion().pipe(
    map(() => true),
    catchError(() => of(router.createUrlTree(['/entrar']))),
  );
};

/**
 * Ademas de sesion, exige uno de estos roles. Se usa en las rutas:
 *
 *   { path: 'usuarios', canActivate: [sesionGuard, rolGuard(['admin'])], ... }
 */
export function rolGuard(rolesPermitidos: CodigoRol[]): CanActivateFn {
  return () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    const avisos = inject(NotificacionesService);

    const rol = auth.rol();
    if (rol && rolesPermitidos.includes(rol)) {
      return true;
    }

    avisos.error('No tienes permiso para esa sección.');
    return router.createUrlTree([auth.rutaInicial()]);
  };
}
