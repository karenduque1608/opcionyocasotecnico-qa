import { expect, Locator, Page } from '@playwright/test'

export class PacienteLoginPage {
  readonly page: Page

  readonly locators = {
    emailInput: '#email',
    passwordInput: '#password',
    loginButton: '#login-button',
    recaptchaChallengeFrame: 'iframe[title="recaptcha challenge expires in two minutes"]',
    errorAlert: '.alert-danger, .kt-alert--danger',
  }

  constructor(page: Page) {
    this.page = page
  }

  async goToLogin() {
    await this.page.goto('https://opcionyo.com/paciente');
    await expect(this.page.locator(this.locators.emailInput)).toBeVisible();
  }

  async login(email: string, password: string) {
    await this.page.locator(this.locators.emailInput).fill(email);
    await this.page.locator(this.locators.passwordInput).fill(password);
    await this.page.locator(this.locators.loginButton).click();
  }

  /**
   * El login está protegido con Google reCAPTCHA v2 invisible: normalmente se
   * verifica solo en segundo plano, pero si Google desconfía de la sesión
   * (por ejemplo, por ser un navegador automatizado) muestra un reto visual
   * (imágenes) dentro de un iframe. Ese reto está diseñado para bloquear
   * precisamente a scripts como este, por lo que no se puede ni se debe
   * "resolver" de forma automática. Aquí solo detectamos si aparece y, de
   * ser así, pausamos la ejecución para que una persona lo resuelva a mano
   * (con la app corriendo en modo headed) y luego reanude el test.
   */
  async resolveCaptchaChallengeIfPresent() {
    const challengeFrame = this.page.locator(this.locators.recaptchaChallengeFrame);
    const appeared = await challengeFrame
      .waitFor({ state: 'visible', timeout: 8000 })
      .then(() => true)
      .catch(() => false);

    if (appeared) {
      if (process.env.CI) {
        // En CI no hay nadie para resolver el reto a mano y no existe Inspector
        // interactivo: fallar rápido con un mensaje claro en vez de colgar el
        // job hasta el timeout con page.pause().
        throw new Error(
          'Apareció el reto visual de reCAPTCHA durante el login en CI. No se puede resolver de forma ' +
          'automática (ver comentario de esta función); el runner de CI suele ser detectado como bot.'
        );
      }
      console.warn(
        'Apareció el reto visual de reCAPTCHA. Resuélvelo manualmente en la ventana del navegador; ' +
        'el test se reanudará automáticamente al continuar.'
      );
      await this.page.pause();
    }
  }

  async expectLoginSucceeded() {
    await expect(this.page).not.toHaveURL(/\/paciente\/login/, { timeout: 30000 });
  }

  async expectLoginFailed() {
    await expect(this.page).toHaveURL(/\/paciente\/login/, { timeout: 30000 });
    await expect(this.page.locator(this.locators.emailInput)).toBeVisible();

    const errorAlert = this.page.locator(this.locators.errorAlert);
    const hasAlert = await errorAlert.first().isVisible().catch(() => false);
    if (hasAlert) {
      await expect(errorAlert.first()).toBeVisible();
    } else {
      console.warn('No se encontró el selector de alerta de error esperado; se validó solo que el login no redirigió.');
    }
  }
}
