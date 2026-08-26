import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';

import { AuthService } from '../servicios/auth.service';

/**
 * Agrega el token de sesion a todas las peticiones a nuestra API.
 *
 * Asi ningun servicio tiene que acordarse de poner la cabecera: se pone
 * sola, en un solo lugar.
 */
export const authInterceptor: HttpInterceptorFn = (peticion, siguiente) => {
  const auth = inject(AuthService);
  const token = auth.token;

  if (!token || !peticion.url.startsWith('/api/')) {
    return siguiente(peticion);
  }

  return siguiente(
    peticion.clone({ setHeaders: { Authorization: `Bearer ${token}` } }),
  );
};
