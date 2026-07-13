import { expect, Page } from '@playwright/test'

 /** Flujo C — Agendamiento: Paciente agenda sesión con especialista disponible: 
  Como no se realizo el pago real, entonces agende una clase master clases:
   * Cree las pruebas de agendamiento de Master Class,
   * porque el agendamiento one to one con un profesional 
   * dependia de la membresia activa, basicamente nos agendamos en una master class 
   * sin poderla cancelar ya que la opcion no esta disponible.
   
   */

export class MasterclassesPage {
  readonly page: Page

  readonly locators = {
    url: 'https://opcionyo.com/paciente/masterclasses',
    tarjeta: 'a.oy-mc-card-link',
    tarjetaGrabada: '.oy-sesion-card--grabado',
    inscribirseButton: 'a.inscribirse',
    agendadoButton: 'button:has-text("Agendado")',
    modalConfirmacionTexto: 'text=¡MasterClass confirmada!',
    continuarButton: '#cerrarModalBtn',
  }

  constructor(page: Page) {
    this.page = page
  }

  async goTo() {
    await this.page.goto(this.locators.url, { waitUntil: 'load' });
    // El listado se carga vía AJAX después del evento "load", así que hay que
    // esperar a que la primera tarjeta esté visible antes de buscar en ellas.
    await this.page.locator(this.locators.tarjeta).first().waitFor({ state: 'visible' });
  }

  /**  
   * Recorre las tarjetas de MasterClass (excluyendo las ya grabadas/pasadas)
   * y devuelve el link de detalle de la primera que no tenga la etiqueta/badge "Inscrito".
   */
  async encontrarPrimeraNoInscrita(): Promise<string> {
    const tarjetas = this.page
      .locator(this.locators.tarjeta)
      .filter({ hasNot: this.page.locator(this.locators.tarjetaGrabada) });

    const total = await tarjetas.count();
    for (let i = 0; i < total; i++) {
      const tarjeta = tarjetas.nth(i);
      const yaInscrito = await tarjeta.getByText('Inscrito', { exact: true }).isVisible().catch(() => false);
      if (!yaInscrito) {
        const href = await tarjeta.getAttribute('href');
        if (href) return href;
      }
    }

    throw new Error('No se encontró ninguna MasterClass sin inscribir en el listado actual.');
  }

  /**
   * Recorre las tarjetas de MasterClass (excluyendo las ya grabadas/pasadas)
   * y devuelve el link de detalle de la primera que ya tenga el badge "Inscrito"
   * (equivalente al estado "Agendado" que se muestra en el detalle).
   */
  async encontrarPrimeraAgendada(): Promise<string> {
    const tarjetas = this.page
      .locator(this.locators.tarjeta)
      .filter({ hasNot: this.page.locator(this.locators.tarjetaGrabada) });

    const total = await tarjetas.count();
    for (let i = 0; i < total; i++) {
      const tarjeta = tarjetas.nth(i);
      const yaInscrito = await tarjeta.getByText('Inscrito', { exact: true }).isVisible().catch(() => false);
      if (yaInscrito) {
        const href = await tarjeta.getAttribute('href');
        if (href) return href;
      }
    }

    throw new Error('No se encontró ninguna MasterClass ya agendada en el listado actual.');
  }

  async irADetalle(href: string) {
    await this.page.goto(new URL(href, this.locators.url).toString(), { waitUntil: 'load' });
  }

  async inscribirse() {
    await this.page.locator(this.locators.inscribirseButton).click();
  }

  async expectInscripcionConfirmada() {
    await expect(this.page.locator(this.locators.modalConfirmacionTexto)).toBeVisible({ timeout: 10000 });
  }

  async cerrarModalConfirmacion() {
    await this.page.locator(this.locators.continuarButton).click();
  }

  async expectApareceComoInscritaEnListado(href: string) {
    await this.goTo();
    const tarjeta = this.page.locator(`${this.locators.tarjeta}[href="${href}"]`);
    await expect(tarjeta.getByText('Inscrito', { exact: true })).toBeVisible();
  }

  async expectNoPermiteReagendar() {
    const botonAgendado = this.page.locator(this.locators.agendadoButton);
    await expect(botonAgendado).toBeVisible();
    await expect(botonAgendado).toBeDisabled();
    await expect(this.page.locator(this.locators.inscribirseButton)).toHaveCount(0);
  }
}
