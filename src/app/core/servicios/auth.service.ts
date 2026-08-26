import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';

import { environment } from '../../../environments/environment';
import { CodigoRol, Credenciales, RespuestaLogin, Usuario } from '../modelos/identidad.model';

const CLAVE_TOKEN = 'datacontrol.token';

/**
 * Sesion del usuario: quien esta conectado y que puede hacer.
 *
 * Es la unica parte de la app que sabe donde se guarda el token. Los
 * componentes solo preguntan `usuario()`, `esAdmin()`, etc.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  private readonly _token = signal<string | null>(localStorage.getItem(CLAVE_TOKEN));
  private readonly _usuario = signal<Usuario | null>(null);

  readonly usuario = this._usuario.asReadonly();
  readonly hayToken = computed(() => this._token() !== null);
  readonly rol = computed<CodigoRol | null>(() => this._usuario()?.rol.codigo ?? null);

  readonly esAdmin = computed(() => this.rol() === 'admin');
  readonly esSupervisor = computed(() => this.rol() === 'supervisor');
  readonly esOperarioHorno = computed(() => this.rol() === 'operario_horno');
  readonly esOperarioSaborizado = computed(() => this.rol() === 'operario_saborizado');

  get token(): string | null {
    return this._token();
  }

  iniciarSesion(credenciales: Credenciales): Observable<RespuestaLogin> {
    return this.http
      .post<RespuestaLogin>(`${environment.apiUrl}/auth/login`, credenciales)
      .pipe(
        tap((respuesta) => {
          localStorage.setItem(CLAVE_TOKEN, respuesta.access_token);
          this._token.set(respuesta.access_token);
          this._usuario.set(respuesta.usuario);
        }),
      );
  }

  /**
   * Al abrir la app, si habia un token guardado se comprueba contra la API
   * (pudo vencerse o el usuario pudo ser desactivado mientras tanto).
   */
  recuperarSesion(): Observable<Usuario> {
    return this.http
      .get<Usuario>(`${environment.apiUrl}/auth/yo`)
      .pipe(tap((usuario) => this._usuario.set(usuario)));
  }

  cambiarPassword(passwordActual: string, passwordNueva: string): Observable<void> {
    return this.http.post<void>(`${environment.apiUrl}/auth/cambiar-password`, {
      password_actual: passwordActual,
      password_nueva: passwordNueva,
    });
  }

  cerrarSesion(irALogin = true): void {
    localStorage.removeItem(CLAVE_TOKEN);
    this._token.set(null);
    this._usuario.set(null);
    if (irALogin) {
      void this.router.navigate(['/entrar']);
    }
  }

  /** A donde mandar a cada rol despues de entrar: a lo que realmente usa. */
  rutaInicial(): string {
    switch (this.rol()) {
      case 'operario_horno':
        return '/horno';
      case 'operario_saborizado':
        return '/saborizado';
      case 'supervisor':
        return '/ordenes';
      default:
        return '/inicio';
    }
  }
}
