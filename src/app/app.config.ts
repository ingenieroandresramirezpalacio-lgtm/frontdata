import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { ApplicationConfig, LOCALE_ID, provideZoneChangeDetection } from '@angular/core';
import { registerLocaleData } from '@angular/common';
import localeEsCo from '@angular/common/locales/es-CO';
import { provideRouter, withComponentInputBinding } from '@angular/router';

import { rutas } from './app.routes';
import { authInterceptor } from './core/interceptores/auth.interceptor';
import { erroresInterceptor } from './core/interceptores/errores.interceptor';

// Fechas y numeros con el formato de Colombia (1.234,56 y dd/mm/aaaa).
registerLocaleData(localeEsCo);

export const appConfig: ApplicationConfig = {
  providers: [
    provideZoneChangeDetection({ eventCoalescing: true }),
    // withComponentInputBinding: los parametros de la ruta (:id) llegan
    // directo como inputs del componente.
    provideRouter(rutas, withComponentInputBinding()),
    provideHttpClient(withInterceptors([authInterceptor, erroresInterceptor])),
    { provide: LOCALE_ID, useValue: 'es-CO' },
  ],
};
