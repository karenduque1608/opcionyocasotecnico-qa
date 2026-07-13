import 'dotenv/config';
import { test } from "@playwright/test";
import { ActividadesPage } from "../pages/actividades.page";

test.describe("Control de acceso - Actividades de Paciente", () => {
  test("Rechaza el acceso a /paciente/actividades con un token no autorizado", async ({ page, context }) => {
    const sessionCookie = process.env.OPCIONYO_SESSION_COOKIE;
    if (!sessionCookie) {
      throw new Error(
        "Falta la variable de entorno OPCIONYO_SESSION_COOKIE. Definela en un archivo .env (ver .env.example)."
      );
    }

    await ActividadesPage.withSessionCookie(context, sessionCookie);

    const actividadesPage = new ActividadesPage(page);
    await actividadesPage.goTo();
    await actividadesPage.expectAccessDenied();
  });
});