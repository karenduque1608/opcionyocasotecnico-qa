import 'dotenv/config';
import { test } from "@playwright/test";
import { PacienteLoginPage } from "../pages/pacienteLogin.page";
import { MasterclassesPage } from "../pages/masterclasses.page";

// El login usa reCAPTCHA (ver pacienteLogin.page.ts) y puede requerir resolver
// un reto manualmente, así que corre en modo headed.
test.use({ headless: false });

test.describe("MasterClasses - Opción Yo", () => {
  test("Inscribe al paciente en la primera MasterClass sin inscribir", async ({ page }) => {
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

    const masterclassesPage = new MasterclassesPage(page);
    await masterclassesPage.goTo();

    const href = await masterclassesPage.encontrarPrimeraNoInscrita();
    await masterclassesPage.irADetalle(href);
    await masterclassesPage.inscribirse();
    await masterclassesPage.expectInscripcionConfirmada();
    await masterclassesPage.cerrarModalConfirmacion();
    await masterclassesPage.expectApareceComoInscritaEnListado(href);
  });
});
