# SIMEM Proxy — Siigo API

Servidor intermediario que permite a la app OT de SIMEM consultar cotizaciones
de Siigo sin errores CORS.

## Deploy en Render

1. Subir esta carpeta a un repositorio GitHub (ej: `simem-proxy`)
2. En render.com → New Web Service → conectar el repositorio
3. Configurar:
   - Build command: `npm install`
   - Start command: `npm start`
   - Environment variable: `SIIGO_KEY` = (la access key de Siigo)
4. Deploy

## Endpoint

GET /cotizacion/:numero
