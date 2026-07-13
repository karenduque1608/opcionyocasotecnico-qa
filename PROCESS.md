```md
# PROCESS.md

# Proceso de trabajo

El objetivo de esta prueba fue construir una solución de automatización clara, mantenible y escalable. Más allá de automatizar algunos escenarios, busqué organizar el proyecto de manera que pueda crecer fácilmente si en el futuro se agregan nuevos casos de prueba.

---

# ¿Por dónde empecé y por qué?

Antes de escribir código, dediqué tiempo a entender el producto.

Ingresé a la aplicación web en producción y me registré con una cuenta personal para conocer el flujo de un usuario real. Durante este análisis recorrí las principales funcionalidades, revisé la navegación, los idiomas disponibles y comprendí el comportamiento general de la plataforma.

También identifiqué algunos mecanismos de seguridad implementados, como el uso de CAPTCHA y el bloqueo temporal de la cuenta después de múltiples intentos de autenticación realizados por el robot de pruebas. Considero que este es un buen mecanismo para proteger la aplicación frente a ataques automatizados.

Realizar este análisis previo me permitió entender el negocio y seleccionar los escenarios con mayor valor para automatizar.

---

# Herramientas utilizadas

## Playwright

Elegí Playwright porque es un framework moderno, rápido y estable para automatización End-to-End.

Las principales razones fueron:

- Soporte para múltiples navegadores (Chromium, Chrome, Firefox y WebKit).
- Auto-wait, reduciendo pruebas inestables.
- Excelente manejo de elementos dinámicos.
- Soporte para múltiples contextos de navegador.
- Captura de screenshots, videos y traces.
- Integración sencilla con procesos de CI/CD.

---

## TypeScript

Elegí TypeScript porque proporciona tipado estático, permitiendo detectar errores durante el desarrollo y facilitando el mantenimiento del proyecto conforme aumenta el número de pruebas.

---

## Visual Studio Code

Fue utilizado como entorno de desarrollo gracias a su excelente integración con Node.js, TypeScript y Playwright.

---

## Google Chrome

Utilicé Google Chrome para realizar el análisis funcional inicial y posteriormente ejecutar las pruebas automatizadas en un entorno similar al utilizado por la mayoría de los usuarios.

---

## Git

Utilicé Git para gestionar el control de versiones y mantener un historial de los cambios realizados durante el desarrollo.

---

## Documentación oficial

Para validar correctamente el flujo de pagos mediante Stripe utilicé la documentación oficial de Stripe, especialmente la sección de tarjetas de prueba para el modo Sandbox.

https://docs.stripe.com/testing?locale=es-419&testing-method=card-numbers

---

## Inteligencia Artificial

Durante el desarrollo de esta prueba utilicé herramientas de Inteligencia Artificial como **ChatGPT** y **Claude** como apoyo al proceso de desarrollo.

Las utilicé principalmente para:

- Resolver dudas puntuales sobre Playwright y TypeScript.
- Consultar mejores prácticas de automatización.
- Validar enfoques para algunos escenarios de prueba.
- Obtener información sobre el funcionamiento de Stripe Sandbox y AWS Chime.
- Mejorar la redacción de la documentación del proyecto.
- Revisar y refinar algunas implementaciones antes de incorporarlas al proyecto.

Las herramientas de IA fueron utilizadas como asistentes para investigación, documentación y validación de ideas. Todas las decisiones de arquitectura, diseño, implementación y selección de los casos de prueba fueron tomadas por mí.

---

# Decisiones tomadas

## Comprender primero el producto

Decidí invertir tiempo en conocer la aplicación antes de automatizar. Considero que entender el negocio y el comportamiento esperado permite seleccionar mejores escenarios y construir pruebas con mayor valor.

---

## Automatizar primero los Happy Paths

Priorizé los Happy Paths porque representan los procesos más importantes para el usuario y son los que generan mayor valor en una primera versión del framework.

Los principales escenarios considerados fueron:

- Registro de usuarios.
- Inicio de sesión.
- Compra de planes.
- Pago mediante Stripe.
- Navegación principal de la aplicación.

Posteriormente sería posible ampliar la cobertura incorporando escenarios negativos, pruebas de regresión y casos límite.

---

## Utilizar Page Object Model (POM)

Decidí implementar el patrón **Page Object Model (POM)** para separar la lógica de interacción con la interfaz de usuario de los casos de prueba.

Este enfoque facilita:

- Reutilización de código.
- Menor duplicación.
- Mejor mantenimiento.
- Mayor legibilidad.
- Escalabilidad del framework.

---

## Mantener una estructura escalable

Desde el inicio organicé el proyecto pensando en su crecimiento, separando páginas, pruebas, datos de prueba y utilidades para facilitar futuras ampliaciones sin afectar el código existente.

---

# ¿Cómo sé que una funcionalidad está lista para producción?

Considero que una funcionalidad está lista para ser liberada a producción cuando:

- Los Happy Paths funcionan correctamente.
- Todos los casos de prueba planificados fueron ejecutados.
- No existen defectos críticos o de alta prioridad.
- Se cumplen los criterios de aceptación definidos para la funcionalidad.
- Se ejecutaron las pruebas de regresión necesarias.
- Se cuenta con evidencia de la ejecución de las pruebas (capturas de pantalla, reportes, videos o logs, según corresponda).

Aunque nunca es posible garantizar la ausencia total de errores, cumplir estos criterios reduce significativamente el riesgo antes de una liberación.

---

# Reflexión final

Mi objetivo durante esta prueba no fue únicamente automatizar escenarios, sino construir una base de automatización clara, mantenible y escalable.

Considero que comprender primero el negocio, seleccionar los escenarios de mayor valor y aplicar buenas prácticas de diseño permite desarrollar una solución que pueda mantenerse y evolucionar fácilmente conforme crezca la aplicación.
```

# Cobertura de Flujos de Prueba

## Flujo A — Login

| Caso de prueba | Estado | Archivo / Observaciones |
|----------------|--------|-------------------------|
| Registro con email y contraseña | ❌ No realizado | El registro se realizó manualmente. |
| Login con credenciales válidas e inválidas | ✅ Realizado | `pacienteLogin.spec` y `pacienteLoginInvalido.spec` |
| Acceso a recurso protegido sin token | ✅ Realizado | `actividadesAcceso.spec` |

---

## Flujo B — Pago con Stripe (Sandbox)

| Caso de prueba | Estado | Archivo / Observaciones |
|----------------|--------|-------------------------|
| Pago exitoso con tarjeta de prueba | ⚠️ Parcial | `pagoTarjetasPrueba.spec`. Se realizaron las pruebas con tarjetas de prueba, pero no fue posible completar el pago porque el ambiente de producción no permitió finalizar la transacción. |
| Pago con tarjeta declinada | ⚠️ Parcial | `pagoTarjetasPrueba.spec`. Se probaron tarjetas de prueba, pero el endpoint siempre respondió con **"Acceso denegado"**, impidiendo validar correctamente el escenario de rechazo de la tarjeta. |
| Webhook de Stripe actualiza el estado de la suscripción en la BD | ❌ No realizado | Puede implementarse utilizando los webhooks de Stripe: https://docs.stripe.com/billing/subscriptions/webhooks |

---

## Flujo C — Agendamiento

| Caso de prueba | Estado | Archivo / Observaciones |
|----------------|--------|-------------------------|
| Paciente agenda sesión con especialista disponible | ⚠️ Parcial | Se validó únicamente la inscripción a **Masterclasses** mediante `masterclassesInscripcion.spec`. No fue posible agendar sesiones **One-to-One**, ya que es necesario contar con una suscripción activa. |
| Otro usuario intenta agendar el mismo slot ocupado | ✅ Realizado | `masterclassesYaAgendada.spec` |
| Paciente cancela la sesión y el slot se libera | ❌ No realizado | No implementado. |

---

## Flujo D — Videollamadas con AWS Chime

No se realizaron pruebas automatizadas sobre el flujo de videollamadas con **AWS Chime**.