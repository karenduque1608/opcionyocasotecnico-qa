import fs from 'fs';
import path from 'path';
import http from 'http';
import { AddressInfo } from 'net';
import { test, expect, chromium } from '@playwright/test';

// Referencia standalone: demuestra cómo probar la lógica de "permiso de
// cámara/mic" (el paso obligatorio antes de cualquier llamada Chime) SIN
// hardware real y SIN una sesión Chime real. Usa los flags de Chromium que
// simulan una cámara/mic reales a nivel de SO:
//   --use-fake-device-for-media-stream  -> sirve un video sintético como si
//                                          fuera la cámara real
//   --use-fake-ui-for-media-stream      -> concede el permiso automáticamente
//                                          (o lo deniega si el valor es "deny")
// El SDK de Chime (o cualquier código que llame a getUserMedia) no puede
// distinguir esto de un dispositivo físico real: es el mismo MediaStream API.
// Por eso esta técnica prueba la lógica real de la app, no una simulación
// débil. Adaptar la URL/selectores al flujo real de "Unirme" en la cita
// agendada una vez confirmados con el equipo de frontend.
//
// Se sirve por HTTP local (no file://): getUserMedia requiere un "secure
// context", y file:// tiene un comportamiento de permisos distinto en
// Chromium que hace que la promesa se quede colgada con estos flags.

const HARNESS_FILE = path.join(__dirname, '..', 'fixtures', 'device-check-harness.html');

async function servirHarness(): Promise<{ url: string; cerrar: () => Promise<void> }> {
  const html = fs.readFileSync(HARNESS_FILE);
  const server = http.createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html' });
    res.end(html);
  });
  await new Promise<void>(resolve => server.listen(0, '127.0.0.1', resolve));
  const { port } = server.address() as AddressInfo;
  return {
    url: `http://127.0.0.1:${port}/`,
    cerrar: () => new Promise<void>((resolve, reject) => server.close(err => (err ? reject(err) : resolve()))),
  };
}

test.describe('Chequeo de cámara/mic previo a videollamada (Chime) - fake devices', () => {
  test('Con permiso concedido, la app activa la cámara y muestra video', async () => {
    const harness = await servirHarness();
    const browser = await chromium.launch({
      args: [
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream', // sin "=deny" => concede el permiso
      ],
    });
    const page = await browser.newPage();

    try {
      await page.goto(harness.url);
      await page.locator('#solicitar-permiso').click();

      const estado = page.locator('#estado');
      await expect(estado).toHaveAttribute('data-estado', 'activa');

      // El MediaStream sintético debe quedar realmente reproduciéndose
      // (no solo "asignado"), igual que exigiría el SDK de Chime.
      await expect
        .poll(() => page.evaluate(() => {
          const video = document.querySelector('video');
          return video ? { readyState: video.readyState, width: video.videoWidth, height: video.videoHeight } : null;
        }))
        .toMatchObject({ width: expect.any(Number), height: expect.any(Number) });

      const dimensiones = await page.evaluate(() => {
        const video = document.querySelector('video');
        return { width: video?.videoWidth ?? 0, height: video?.videoHeight ?? 0 };
      });
      expect(dimensiones.width).toBeGreaterThan(0);
      expect(dimensiones.height).toBeGreaterThan(0);
    } finally {
      await browser.close();
      await harness.cerrar();
    }
  });

  test('Con permiso denegado, la app muestra un estado de error identificable (no se cuelga)', async () => {
    const harness = await servirHarness();
    const browser = await chromium.launch({
      args: [
        '--use-fake-device-for-media-stream',
        '--use-fake-ui-for-media-stream=deny', // deniega el permiso automáticamente
      ],
    });
    const page = await browser.newPage();

    try {
      await page.goto(harness.url);
      await page.locator('#solicitar-permiso').click();

      const estado = page.locator('#estado');
      await expect(estado).toHaveAttribute('data-estado', 'denegado', { timeout: 10000 });
      await expect(estado).toHaveAttribute('data-error-name', 'NotAllowedError');
      await expect(estado).toContainText('Permiso denegado');
    } finally {
      await browser.close();
      await harness.cerrar();
    }
  });
});
