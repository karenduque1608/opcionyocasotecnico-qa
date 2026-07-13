import 'dotenv/config';
import { test } from "@playwright/test";
import { PacienteLoginPage } from "../pages/pacienteLogin.page";

// El reto visual de reCAPTCHA (si aparece) requiere interacción humana,
// así que este spec corre en modo headed para poder resolverlo a mano.
test.use({ headless: false });

test.describe("Login de Paciente - Opción Yo", () => {
  test("Ingresar con credenciales válidas", async ({ page }) => {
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
  });
});
