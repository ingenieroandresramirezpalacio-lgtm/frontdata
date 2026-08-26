import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

import { ETIQUETAS_ROL } from '../../core/modelos/identidad.model';
import { AuthService } from '../../core/servicios/auth.service';
import { NotificacionesService } from '../../core/servicios/notificaciones.service';
import { BotonComponent } from '../../ui/boton.component';
import { TarjetaComponent } from '../../ui/tarjeta.component';

/** Datos del usuario conectado y cambio de su propia contrasena. */
@Component({
  selector: 'app-mi-cuenta',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule, TarjetaComponent, BotonComponent],
  template: `
    <div class="mx-auto max-w-2xl space-y-6">
      <h1 class="text-2xl font-bold text-slate-800">Mi cuenta</h1>

      <app-tarjeta titulo="Tus datos">
        <dl class="grid gap-4 sm:grid-cols-2">
          <div>
            <dt class="text-sm text-slate-500">Nombre</dt>
            <dd class="font-semibold text-slate-800">{{ auth.usuario()?.nombre_completo }}</dd>
          </div>
          <div>
            <dt class="text-sm text-slate-500">Usuario</dt>
            <dd class="font-semibold text-slate-800">{{ auth.usuario()?.nombre_usuario }}</dd>
          </div>
          <div>
            <dt class="text-sm text-slate-500">Rol</dt>
            <dd class="font-semibold text-slate-800">{{ etiquetaRol() }}</dd>
          </div>
        </dl>
      </app-tarjeta>

      <app-tarjeta
        titulo="Cambiar contraseña"
        subtitulo="Mínimo 8 caracteres. Si la olvidas, el Administrador puede asignarte una nueva."
      >
        <form [formGroup]="formulario" (ngSubmit)="guardar()" class="space-y-4">
          <div>
            <label class="etiqueta" for="actual">Contraseña actual</label>
            <input
              id="actual"
              type="password"
              class="campo"
              formControlName="password_actual"
              autocomplete="current-password"
            />
          </div>
          <div>
            <label class="etiqueta" for="nueva">Contraseña nueva</label>
            <input
              id="nueva"
              type="password"
              class="campo"
              formControlName="password_nueva"
              autocomplete="new-password"
              [class.campo-invalido]="invalidoNueva()"
            />
            @if (invalidoNueva()) {
              <p class="error-campo">La contraseña nueva debe tener al menos 8 caracteres.</p>
            }
          </div>
          <app-boton tipo="submit" [cargando]="enviando()">Guardar contraseña</app-boton>
        </form>
      </app-tarjeta>
    </div>
  `,
})
export class MiCuentaPage {
  private readonly fb = inject(FormBuilder);
  private readonly avisos = inject(NotificacionesService);
  protected readonly auth = inject(AuthService);

  protected readonly enviando = signal(false);

  protected readonly formulario = this.fb.nonNullable.group({
    password_actual: ['', Validators.required],
    password_nueva: ['', [Validators.required, Validators.minLength(8)]],
  });

  protected etiquetaRol(): string {
    const rol = this.auth.rol();
    return rol ? ETIQUETAS_ROL[rol] : '';
  }

  protected invalidoNueva(): boolean {
    const control = this.formulario.controls.password_nueva;
    return control.invalid && control.touched;
  }

  protected guardar(): void {
    if (this.formulario.invalid) {
      this.formulario.markAllAsTouched();
      return;
    }

    const { password_actual, password_nueva } = this.formulario.getRawValue();
    this.enviando.set(true);
    this.auth.cambiarPassword(password_actual, password_nueva).subscribe({
      next: () => {
        this.enviando.set(false);
        this.formulario.reset();
        this.avisos.exito('Tu contraseña quedó cambiada.');
      },
      error: () => this.enviando.set(false),
    });
  }
}
