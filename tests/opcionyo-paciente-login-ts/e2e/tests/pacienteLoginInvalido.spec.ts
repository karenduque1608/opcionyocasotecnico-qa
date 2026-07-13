import { test } from "@playwright/test";
import { PacienteLoginPage } from "../pages/pacienteLogin.page";

// El reto visual de reCAPTCHA (si aparece) requiere interacción humana,
// así que este spec corre en modo headed para poder resolverlo a mano.
test.use({ headless: false });

// Credenciales de un usuario que no existe en el sistema: no son datos
// sensibles (no otorgan acceso a nada), así que no requieren .env.
const UNREGISTERED_EMAIL = "usuario.no.registrado.qa@example.com";
const UNREGISTERED_PASSWORD = "ClaveInvalida123.";

test.describe("Login de Paciente - Opción Yo", () => {
  test("Rechaza el ingreso con usuario y contraseña no registrados", async ({ page }) => {
    const loginPage = new PacienteLoginPage(page);
    await loginPage.goToLogin();
    await loginPage.login(UNREGISTERED_EMAIL, UNREGISTERED_PASSWORD);
    await loginPage.resolveCaptchaChallengeIfPresent();
    await loginPage.expectLoginFailed();
  });
});
