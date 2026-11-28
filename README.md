# AMIGUITO PELUDITO 🐾 · versión Netlify

Sitio web de servicios para perros y gatos: catálogo, precios, reservas, opiniones, preguntas frecuentes y chatbot con IA (OpenAI).

## Estructura

```
public/                     ← lo que se publica
  index.html, styles.css, app.js
  gracias.html, 404.html, _headers
  assets/ (logo y ilustraciones de respaldo)
netlify/functions/chat.mjs  ← Netlify Function: POST /api/chat → OpenAI
netlify.toml                ← configuración de Netlify
test/chat.test.mjs          ← pruebas de la función
.env.example                ← plantilla para pruebas locales
```

## Publicar en Netlify (recomendado: con GitHub)

1. Sube **el contenido de esta carpeta** a un repositorio de GitHub (el `.gitignore` ya excluye `.env`).
2. En Netlify: **Add new site → Import an existing project** → elige el repositorio.
3. Netlify lee `netlify.toml` automáticamente: ejecuta `npm run build` (pruebas automatizadas), publica `public` y detecta las funciones en `netlify/functions`. Pulsa **Deploy**.
4. **Activa el chatbot** (ver abajo) y vuelve a desplegar.

También puedes publicar desde terminal: `npx netlify-cli deploy --prod` (después de `npx netlify-cli login` y `npx netlify-cli init`).

## Activar el chatbot con tu clave de OpenAI (de forma segura)

1. Crea una clave en <https://platform.openai.com/api-keys> y fija un **límite de gasto** en tu cuenta de OpenAI.
2. Netlify → tu sitio → **Site configuration → Environment variables → Add a variable**.
3. Crea `OPENAI_API_KEY` con tu clave. Marca **Contains secret values** y deja el alcance en **Functions**.
4. (Opcional) Crea `OPENAI_MODEL`. Por defecto usa `gpt-4o-mini`.
5. **Deploys → Trigger deploy → Deploy site** (las variables nuevas solo se aplican en un deploy nuevo).

No subas nunca una clave API a GitHub ni la pegues en `.env.example`. La clave solo se lee dentro de `netlify/functions/chat.mjs`; el navegador solo conoce `/api/chat`. Si la clave falta o OpenAI falla, el chat muestra un mensaje amable y un botón de WhatsApp.
La función incluye un límite de 20 mensajes por minuto por IP (configurado en `chat.mjs`).

## Reservas con Netlify Forms

El formulario `reservas` (nombre, WhatsApp, mascota, tipo, servicio, promoción, fecha, horario y notas) se detecta automáticamente al desplegar. Además, el botón **Reservar directo por WhatsApp** abre WhatsApp con los datos ya escritos (esa vía no pasa por Netlify Forms). Las solicitudes aparecen en **Netlify → Forms → reservas**.

- Para recibir un correo por cada solicitud: **Forms → Form notifications → Add notification → Email**.
- Si no aparece el formulario: **Site configuration → Forms → Enable form detection** y redespliega.
- Incluye un campo trampa anti-spam (`bot-field`). El plan gratuito de Netlify tiene un límite mensual de envíos; revisa tu cuota en el panel.

## Personalizar

- **WhatsApp**: el número de contacto configurado es `+51 960 968 249` (formato de enlace: `51960968249`).
- **Instagram**: `@amiguito.peludito` (pie de página y galería).
- **Promociones**: las 3 tarjetas de `#promociones` en `public/index.html` son **ejemplos**. Cambia sus textos por las promociones reales, actualiza el `<select name="promo">` del formulario y la sección «PROMOCIONES DE EJEMPLO» de `SYSTEM_PROMPT` en `chat.mjs`. Para quitar la etiqueta, borra los `<span class="promo-badge">`.
- **Galería**: 8 fotos de Unsplash en `#galeria`. Para usar tus fotos, súbelas a `public/assets/` y cambia `src` y `data-full` de cada `<button class="gallery-item">`.
- **Precios y servicios que conoce la IA**: edita `SYSTEM_PROMPT` en `netlify/functions/chat.mjs`. Debe coincidir con lo que muestra la web.
- **Fotos**: usan Unsplash. Si una no carga, se muestra una ilustración local. Para usar tus fotos, ponlas en `public/assets/` y cambia las rutas `src`.

## Probar en tu computadora

```bash
cp .env.example .env     # pon tu clave real en .env
npm run dev              # abre netlify dev (instala Netlify CLI con npx la primera vez)
npm test                 # pruebas de la función (no necesitan clave ni internet)
```

Con `netlify dev` el chat usa tu clave real; el formulario solo se guarda en Netlify ya desplegado.

## Notas del proyecto escolar

Los precios y opiniones son de ejemplo y así se indica en la web. No ingreses datos sensibles en el chat.
