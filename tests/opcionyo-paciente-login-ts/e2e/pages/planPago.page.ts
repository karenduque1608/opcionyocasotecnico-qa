import { expect, Page } from '@playwright/test'

export class PlanPagoPage {
  readonly page: Page

  readonly locators = {
    metodoPagoTarjeta: '#metodo_pago_tc',
    terminosCheckbox: '#inlineCheckbox1',
    stripeCardFrame: 'iframe[title="Secure card payment input frame"]',
    cardNumberInput: '[name="cardnumber"], [placeholder="Card number"]',
    cardExpiryInput: '[name="exp-date"], [placeholder="MM / YY"]',
    cardCvcInput: '[name="cvc"], [placeholder="CVC"]',
    cardPostalInput: '[name="postal"], [placeholder="ZIP"]',
    pagarButton: 'button.boton-pagar',
  }

  constructor(page: Page) {
    this.page = page
  }

  async goTo(planId: string) {
    await this.page.goto(`https://opcionyo.com/paciente/planes/${planId}`, { waitUntil: 'load' });
  }

  async seleccionarTarjetaCredito() {
    await this.page.locator(this.locators.metodoPagoTarjeta).check();
  }

  async aceptarTerminos() {
    const checkbox = this.page.locator(this.locators.terminosCheckbox);
    if (await checkbox.isVisible().catch(() => false)) await checkbox.check();
  }

  async llenarTarjeta(numero: string, expiracion: string, cvc: string, codigoPostal: string) {
    const stripeFrame = this.page.frameLocator(this.locators.stripeCardFrame);
    await stripeFrame.locator(this.locators.cardNumberInput).first().fill(numero);
    await stripeFrame.locator(this.locators.cardExpiryInput).first().fill(expiracion);
    await stripeFrame.locator(this.locators.cardCvcInput).first().fill(cvc);

    // Este Card Element no siempre incluye el campo de código postal (depende
    // de la configuración de Stripe), así que se llena solo si está presente
    // en vez de esperar indefinidamente a que aparezca.
    const postalInput = stripeFrame.locator(this.locators.cardPostalInput).first();
    const tienePostal = await postalInput.isVisible({ timeout: 3000 }).catch(() => false);
    if (tienePostal) await postalInput.fill(codigoPostal);
  }

  async pagar() {
    await this.page.locator(this.locators.pagarButton).click();
  }

  async expectPagoExitosoConTarjetaPrueba() {
    await expect(
      this.page.getByText('Your card was declined. Your request was in live mode, but used a known test card.').first()
    ).toBeVisible({ timeout: 20000 });
  }
}
