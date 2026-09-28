# Despliegue de Google Apps Script

Esta opción permite guardar respuestas en Google Sheets sin crear un servidor propio.

## Preparar la hoja

1. Crea un archivo de Google Sheets.
2. Usa una hoja llamada `Respuestas` o deja que el script la cree automáticamente.
3. No agregues datos personales sensibles. Usa códigos o seudónimos.

## Instalar el script

1. En Google Sheets, abre Extensiones > Apps Script.
2. Borra el contenido inicial.
3. Pega `apps-script/Code.gs`.
4. Guarda el proyecto.
5. Ejecuta una vez `doGet` para autorizar si Google lo solicita.

## Publicar como aplicación web

1. Selecciona Desplegar > Nuevo despliegue.
2. Tipo: Aplicación web.
3. Ejecutar como: propietario del documento.
4. Acceso: elige la opción permitida por la institución.
5. Haz clic en Desplegar.
6. Copia la URL que termina en `/exec`.

## Conectar la web

1. Crea un archivo `.env` a partir de `.env.example`.
2. Agrega:

```text
VITE_SUBMISSION_ENDPOINT=https://script.google.com/macros/s/XXXXX/exec
```

3. Ejecuta `npm run build` o vuelve a publicar.

## Limitación de CORS

La app usa `fetch` con `mode: 'no-cors'` porque Apps Script no permite una respuesta CORS cómoda para una SPA estática sencilla. El navegador no puede leer el contenido de la respuesta, pero sí puede enviar el registro. Si se necesita confirmación fuerte de guardado, una alternativa simple es usar un endpoint de Netlify Functions, Vercel Functions o Cloudflare Workers con CORS configurado.
