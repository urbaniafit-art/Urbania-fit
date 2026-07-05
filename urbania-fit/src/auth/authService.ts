export interface IAuthService {
  register(input: { email: string; password: string; name: string }): Promise<{ userId: string }>;
  login(input: { email: string; password: string }): Promise<{ userId: string }>;
  logout(): Promise<void>;
  /** userId de la sesión persistida, o null si no hay sesión activa. */
  getCurrentUserId(): Promise<string | null>;
  changePassword(userId: string, input: { oldPassword: string; newPassword: string }): Promise<void>;
  /**
   * Login con Google (OAuth vía navegador). Devuelve el userId si la sesión quedó
   * establecida en este mismo llamado (nativo), o null si el flujo sigue fuera de
   * la app (redirect de página completa en web) o el usuario canceló.
   */
  signInWithGoogle(): Promise<{ userId: string } | null>;
  /** Envía el email de recuperación de contraseña (el link abre /set-password). */
  requestPasswordReset(email: string): Promise<void>;
  /** Fija la nueva contraseña del usuario autenticado (sesión de recovery o normal). */
  updatePassword(newPassword: string): Promise<void>;
  /** true si la cuenta tiene proveedor email/contraseña (false = solo Google). */
  hasPasswordProvider(): Promise<boolean>;
}

export class AuthError extends Error {}
export class InvalidCredentialsError extends AuthError {
  constructor() {
    super('Email o contraseña incorrectos.');
  }
}
export class EmailAlreadyRegisteredError extends AuthError {
  constructor() {
    super('Ya existe una cuenta registrada con ese email.');
  }
}
