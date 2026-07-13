import { expect, BrowserContext, Page } from '@playwright/test'

export class ActividadesPage {
  readonly page: Page

  readonly locators = {
    url: 'https://opcionyo.com/paciente/actividades',
    heading: 'text=Actividades',
  }

  constructor(page: Page) {
    this.page = page
  }

  /** Flujo A — Login : Acceso a recurso protegido sin token.
   * Inyecta una cookie de sesión ya existente (capturada desde el navegador)
   * en el contexto, en vez de iniciar sesión por UI. Simula reusar un token
   * de sesión para acceder directamente al recurso.
   */
  static async withSessionCookie(context: BrowserContext, cookieHeader: string) {
    const cookies = cookieHeader
      .split(';')
      .map(pair => pair.trim())
      .filter(Boolean)
      .map(pair => {
        const idx = pair.indexOf('=');
        return {
          name: pair.slice(0, idx),
          value: decodeURIComponent(pair.slice(idx + 1)),
          domain: 'opcionyo.com',
          path: '/',
        };
      });
    await context.addCookies(cookies);
  }

  async goTo() {
    return this.page.goto(this.locators.url, { waitUntil: 'networkidle' });
  }

  async expectAccessGranted() {
    await expect(this.page).toHaveURL(/\/paciente\/actividades$/);
    await expect(this.page.locator(this.locators.heading).first()).toBeVisible();
  }

/* Como es con un token inexistente , ingresar a mis actividades debe ser denegado, 
por lo tanto la prueba tuvo un resultado exitoso con:
*/  
  async expectAccessDenied() {
    await expect(this.page).toHaveURL(/\/paciente\/login/);
  }
}
