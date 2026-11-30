# GBM Portfolio Dashboard — app multiusuario para GitHub Pages

Dashboard de portafolio de GBM (Grupo Bursátil Mexicano) que cada persona usa **con sus propios datos**. La app vive en GitHub Pages y lee la hoja de cálculo de cada usuario con su cuenta de Google. No hay servidor, no hay base de datos central: tus datos nunca salen de tu cuenta de Google.

## Cómo funciona

1. **Tu hoja es tu base de datos.** Es una copia de la hoja plantilla, que incluye el Apps Script que ya conoces: lee tus correos de GBM, registra tus órdenes y movimientos SPEI, calcula posiciones y promedios, y trae los precios con fórmulas `GOOGLEFINANCE`.
2. **La app web solo lee tu hoja.** Al entrar con tu cuenta de Google, la app pide permiso únicamente para **leer** tu hoja (`spreadsheets.readonly`) y dibuja el Resumen (KPIs, heatmap, matriz multitemporal, distribución, posiciones, efectivo, dividendos), Operaciones (vista por emisora, gráfica por semana, historial completo) y Configuración (conexión de la hoja, llave de Finnhub y sesión, al final). Al tocar una tarjeta del heatmap se abre la ficha de la emisora con su gráfica de precios, PER, dividendos y rango.
3. **La app NUNCA lee tu Gmail.** El que lee tus correos es tu propio script, dentro de tu cuenta, como siempre lo ha hecho. La página web no tiene acceso a tu correo.

## Uso para una persona nueva (3 pasos)

### Paso 1. Haz una copia de la hoja plantilla

Abre la hoja plantilla y haz una copia en tu Drive (**Archivo → Hacer una copia**):

**https://docs.google.com/spreadsheets/d/152e7Y5za6up124w1Pvtqvwy4fyeJm3rROuXPvcBFcr0/edit?usp=drivesdk**

La plantilla trae la estructura completa (Dashboard, Acciones Activas, Órdenes, Movimientos de Efectivo, Dividendos, Calc_Data y demás pestañas), con los encabezados y las fórmulas, pero **sin ningún dato personal**: sin órdenes, sin movimientos, sin dividendos, sin promedios y sin contratos. Los KPIs empiezan en $0 hasta que tu script haga la primera sincronización.

> La lista de emisoras de la plantilla trae 0 títulos. Revisa la pestaña **Acciones Activas** y ajusta las filas a las emisoras que tú operas (agrega una fila si te falta alguna).

### Paso 2. Autoriza el script y crea el trigger horario

En tu copia de la hoja:

1. Ve a **Extensiones → Apps Script**. El script viene copiado con la hoja (funciones `sincronizarGBMDesdeGmail` y `recalcularPosicionesYDashboard`).
2. Ejecuta `sincronizarGBMDesdeGmail` una vez a mano y **autoriza** los permisos que pide (leer tus correos de GBM y escribir en tu hoja). Es la única vez que se te pedirán.
3. Crea el trigger horario para que se actualice solo: en el editor de Apps Script ve a **Activadores** (icono de reloj) → **Añadir activador** → función `sincronizarGBMDesdeGmail` → **por tiempo, cada hora**. Guarda.

> Los activadores no se copian con la hoja: este paso hay que hacerlo en cada copia. Sin el trigger, tu hoja solo se actualiza cuando ejecutes el script a mano.

Espera a la primera sincronización (o ejecútala a mano) y verifica que tu pestaña **Órdenes** ya tenga tus movimientos.

### Paso 3. Abre el sitio, entra con Google y pega tu hoja

1. Abre el sitio del dashboard.
2. Pulsa **Conectar con Google** y elige tu cuenta (la misma de tu hoja).
3. Pega el **enlace o el ID de tu hoja** (la copia del paso 1). Solo se te pide una vez: queda guardado en tu navegador.
4. Listo: verás tu Resumen y tus Operaciones. Cada vez que tu script sincronice (cada hora), la app mostrará los datos nuevos al recargar.

Si quieres cambiar de hoja, usa el botón **Cambiar hoja**. Para salir, **Cerrar sesión**.

## Instalar la app en el celular (PWA)

La app se puede instalar como una app más en el celular, con su icono en la pantalla de inicio y abriendo a pantalla completa (sin la barra del navegador):

1. Abre el sitio en **Chrome** (Android) o **Safari** (iPhone).
2. En Android: menú **⋮ → Instalar app** (o «Añadir a pantalla de inicio»). En iPhone: **Compartir → Añadir a pantalla de inicio**.
3. Si Chrome dice «No se puede instalar esta app», recarga la página una vez (el manifest y el service worker deben cargarse primero) y vuelve a intentarlo.

La instalación solo crea el acceso directo: los datos siguen viviendo en tu hoja y la app los pide en vivo con tu sesión de Google. El icono es un SVG (`icon.svg`); si prefieres PNGs, súbelos al repo y agrégalos al `manifest.json` (192 y 512 px).

## Precios en vivo (opcional)

Por defecto la app usa los precios de tu hoja (fórmulas `GOOGLEFINANCE`). Si quieres cotizaciones y PER actual en vivo en el Resumen, puedes agregar tu propia llave gratuita de Finnhub:

1. Crea tu cuenta gratis en **https://finnhub.io/register** y copia tu API Key.
2. En la pestaña **Configuración** (al final del dashboard), pégala en el campo **API Key de Finnhub (opcional)** y pulsa **Guardar llave**. También puedes cambiarla o quitarla después desde ahí.
3. Al cargar o pulsar **Actualizar datos**, la app pide la cotización en vivo de cada emisora activa y recalcula posiciones, KPIs, heatmap, distribución y widget. El distintivo **Precios** arriba del Resumen indica la fuente: **En vivo · HH:MM** (todas), **Mixto · HH:MM** (solo algunas) o **Hoja** (ninguna).

- **Es opcional**: sin llave, la app funciona igual con los precios de tu hoja. La vista Operaciones (ganancia realizada, promedios, historial) siempre usa los importes históricos de Órdenes y no cambia con los precios en vivo. La ganancia realizada es ventas netas − costo de lo vendido (costo prom. × títulos vendidos), no de todo lo comprado.
- **La llave vive solo en tu navegador** (localStorage). Nunca se sube al repositorio ni a ningún servidor de esta app: viaja únicamente de tu navegador a Finnhub cuando pide las cotizaciones y el PER actual (`/quote` y `/stock/metric`, ambos incluidos en el plan gratuito). El plan gratuito de Finnhub permite 60 llamadas por minuto, suficiente para ~22 emisoras al cargar (2 llamadas por emisora: precio y PER). Si la API no devuelve PER para una emisora (por ejemplo, las de BMV), la app usa el PER de tu hoja.
- **Respaldo**: si una cotización falla (sin internet, llave inválida, límite excedido o símbolo no encontrado), esa emisora usa su precio de la hoja y el resto sigue funcionando.

> No se probó Stooq como respaldo sin llave: la comprobación con `curl` no devolvió la cabecera `Access-Control-Allow-Origin` (solo la respuesta del proxy), así que el navegador bloquearía esa llamada. Por eso no se implementó.

## Para el dueño del repositorio (despliegue)

1. **Crea el repositorio en GitHub** (nombre sugerido: `GBM-Portfolio-Dashboard`) y sube `index.html` y este `README.md` a la rama `main`.
2. **Activa GitHub Pages**: Settings → Pages → Source: Deploy from a branch → rama `main`, carpeta `/ (root)`. El sitio quedará en `https://victorvillahe.github.io/GBM-Portfolio-Dashboard/` (o el usuario que corresponda).
3. **Crea el Client ID de OAuth en Google Cloud Console** (con tu cuenta de Google):
   - Crea un proyecto (o usa uno existente) y habilita la **Google Sheets API**.
   - Ve a **APIs y servicios → Credenciales → Crear credenciales → ID de cliente de OAuth → Aplicación web**.
   - En **Orígenes de JavaScript autorizados** agrega exactamente: `https://victorvillahe.github.io`
   - Copia el Client ID y pégalo en `index.html`, en la constante `GOOGLE_CLIENT_ID` (donde dice `'TU_CLIENT_ID_AQUI'`).
4. **Publicación de la pantalla de consentimiento**: el permiso que pide la app es de solo lectura de hojas de cálculo. Mientras el proyecto esté en modo de pruebas, solo podrán entrar las cuentas que agregues como usuarios de prueba. Para que **cualquier persona** pueda entrar, publica el proyecto (pantalla de consentimiento en producción); Google puede pedir verificar la app por el alcance de lectura. Ese trámite es del dueño del proyecto, no de cada usuario.

## Privacidad

- **El código es público** (está en GitHub), pero **los datos quedan en la cuenta de Google de cada quien**. La app no guarda tus datos en ningún servidor.
- La app pide un solo permiso: **ver tus hojas de cálculo** (`spreadsheets.readonly`). No puede modificar tu hoja ni leer tu correo, tus contactos ni tu Drive.
- El token de acceso vive solo en tu navegador. Puedes revocar el permiso cuando quieras en https://myaccount.google.com/permissions y cerrar sesión en la app.
- No subas al repositorio ninguna hoja con tus datos ni ningún Client Secret: el Client ID es público por diseño, el Secret nunca se usa en esta app (no hay backend).

## Notas y limitaciones

- **Los precios vienen de tu hoja** (fórmulas `GOOGLEFINANCE`), no de ninguna API de bolsa. Tienen el retraso habitual de Google Finance (~15 min) y se actualizan cuando tu script sincroniza. Si guardaste tu llave de Finnhub, el Resumen usa cotizaciones en vivo (ver «Precios en vivo (opcional)»).
- **La hoja se actualiza cada hora** por el trigger del script. Si acabas de operar, la app mostrará el movimiento en la siguiente sincronización.
- **Ganancia realizada por emisora** = ventas netas − costo de lo vendido (costo prom. de compra × títulos vendidos). Es la misma definición de la app original.
- **Precio neto**: compra = precio + comisión por título; venta = precio − comisión por título. Comisión GBM: 0.25 % del importe.
- **Semana (YYWW)**: año de 2 dígitos + semana ISO de la fecha.
- Si una sección no tiene datos (hoja nueva sin sincronizar), muestra "Sin datos" en vez de fallar.
- La app funciona en el navegador del celular y de la computadora; los datos son los mismos porque viven en tu hoja, no en el dispositivo.
