import 'dotenv/config';
import { test } from "@playwright/test";
import { PacienteLoginPage } from "../pages/pacienteLogin.page";
import { PlanPagoPage } from "../pages/planPago.page";

// El login usa reCAPTCHA (ver pacienteLogin.page.ts) y puede requerir resolver
// un reto manualmente, así que corre en modo headed.
test.use({ headless: false });

const PLAN_ID = "871595df-b2bc-4bf5-8085-8776867043a1";

// Dos tarjetas de prueba distintas de Stripe (una que normalmente simula un
// pago exitoso y otra que simula un rechazo genérico). El checkout usa la
// publishable key en modo LIVE (pk_live_...), y se verificó manualmente que
// Stripe bloquea CUALQUIER tarjeta de prueba reconocida antes de aplicar esa
// simulación específica: ambas terminan con el mismo mensaje de rechazo
// (decline_code: live_mode_test_card), sin procesar ningún cargo real.
const TARJETA_EXITOSA_STRIPE = { numero: "4242424242424242", expiracion: "12/34", cvc: "123", codigoPostal: "12345" };
const TARJETA_RECHAZO_STRIPE = { numero: "4000000000000002", expiracion: "12/34", cvc: "123", codigoPostal: "12345" };

test.describe("Pago de Plan - Tarjetas de prueba de Stripe", () => {
  test("Ambas tarjetas de prueba terminan rechazadas por ser modo live", async ({ page }) => {
    const email = process.env.OPCIONYO_EMAIL;
    const password = process.env.OPCIONYO_PASSWORD;
    if (!email || !password) {
      throw new Error(
        "Faltan las variables de entorno OPCIONYO_EMAIL / OPCIONYO_PASSWORD. Definelas en un archivo .env (ver .env.example)."
      );
    }

    const loginPage = new PacienteLoginPage(page);
    await loginPage.goToLogin();
    await loginPage.login(email, password);
    await loginPage.resolveCaptchaChallengeIfPresent();
    await loginPage.expectLoginSucceeded();

    const planPagoPage = new PlanPagoPage(page);

    await test.step("Tarjeta de prueba 4242... (normalmente simula éxito)", async () => {
      await planPagoPage.goTo(PLAN_ID);
      await planPagoPage.seleccionarTarjetaCredito();
      await planPagoPage.aceptarTerminos();
      await planPagoPage.llenarTarjeta(
        TARJETA_EXITOSA_STRIPE.numero,
        TARJETA_EXITOSA_STRIPE.expiracion,
        TARJETA_EXITOSA_STRIPE.cvc,
        TARJETA_EXITOSA_STRIPE.codigoPostal
      );
      await planPagoPage.pagar();
      await planPagoPage.expectPagoExitosoConTarjetaPrueba();
    });

    await test.step("Tarjeta de prueba 4000...0002 (normalmente simula rechazo)", async () => {
      await planPagoPage.goTo(PLAN_ID);
      await planPagoPage.seleccionarTarjetaCredito();
      await planPagoPage.aceptarTerminos();
      await planPagoPage.llenarTarjeta(
        TARJETA_RECHAZO_STRIPE.numero,
        TARJETA_RECHAZO_STRIPE.expiracion,
        TARJETA_RECHAZO_STRIPE.cvc,
        TARJETA_RECHAZO_STRIPE.codigoPostal
      );
      await planPagoPage.pagar();
      await planPagoPage.expectPagoExitosoConTarjetaPrueba();
    });
  });
});
