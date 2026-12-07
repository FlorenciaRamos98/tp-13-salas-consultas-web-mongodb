# TP13 – Búsqueda y consulta de reservas desde la web y la API

## 1. Descripción del proyecto

El proyecto consiste en ampliar la aplicación de reservas de salas mediante la incorporación de funcionalidades de búsqueda, filtrado, ordenamiento y paginación, tanto en el sitio web como en la API.

Las nuevas funcionalidades permiten:

- **Búsqueda por estudiante:** localizar reservas mediante una coincidencia parcial del nombre del estudiante, sin distinguir mayúsculas y minúsculas.
- **Filtro por sala:** obtener reservas correspondientes a una sala específica.
- **Ordenamiento:** organizar los resultados por nombre del estudiante o por cantidad de personas, en orden ascendente o descendente.
- **Paginación:** consultar los resultados en páginas, indicando el número de página y la cantidad de registros por página.

Los criterios de búsqueda, filtrado y ordenamiento se comparten entre el sitio web y la API mediante el servicio de reservas, sin realizar solicitudes HTTP internas.

Se conserva el funcionamiento heredado de los trabajos anteriores, incluyendo la creación, consulta, edición completa, actualización parcial y eliminación de reservas.

La aplicación utiliza Node.js, Express, MongoDB Atlas y Mongoose. El sitio web y la API trabajan sobre la misma base de datos.

**Nombre del proyecto:** `tp-13-salas-consultas-web-mongodb`

## 2. Versiones utilizadas

| Tecnología | Versión |
|---|---:|
| Node.js | 24.19.0 |
| npm | 11.17.0 |
| Express | 5.2.1 |
| Mongoose | 9.11.2 |
| EJS | 6.0.1 |
| express-ejs-layouts | 2.5.1 |
| Morgan | 1.12.1 |
| ESLint | 10.12.0 |
| @eslint/js | 10.0.1 |
| Prettier | 3.9.10 |

Se conserva el uso de módulos CommonJS. Las versiones de las dependencias se comprobaron con `npm ls --depth=0`.

## 3. MongoDB Atlas y configuración DNS

- **Proveedor:** MongoDB Atlas, nivel Free.
- **Base de datos:** `reservas_salas_u13`.
- **Colección:** `reservas`.
- **Configuración privada:** archivo `.env`.
- **Plantilla de configuración:** `.env.example`.

La conexión se realiza mediante variables de entorno. El archivo `.env` contiene los datos privados de conexión y no debe subirse al repositorio.

Se utiliza una base de datos independiente para el TP13, conservando la configuración de conexión y resolución DNS del proyecto anterior.

La configuración DNS se encuentra en `src/config/base-datos.js`, donde se establecen los servidores DNS públicos `8.8.8.8` y `1.1.1.1`.

La conexión se realiza mediante Mongoose y utiliza una URI con el prefijo `mongodb+srv://`.

No se incluyen en este README contraseñas ni cadenas de conexión privadas.

## 4. Instalación y ejecución

### Instalación

Clonar el repositorio y abrir una terminal dentro de la carpeta del proyecto.

Instalar las dependencias:

```bash
npm ci
```

### Configuración del entorno

Crear un archivo `.env` tomando como referencia `.env.example`.

Completar las siguientes variables:

- `PORT=3000`
- `NODE_ENV=development`
- `MONGODB_URI`: cadena de conexión de MongoDB Atlas correspondiente a la base de datos `reservas_salas_u13`.

El archivo `.env` contiene información privada y no debe subirse al repositorio. Se incluye `.env.example` como plantilla, sin credenciales reales.

### Comprobación y ejecución

Verificar el formato y la calidad del código:

```bash
npm run check
```

Comprobar la conexión con MongoDB Atlas:

```bash
node --env-file=.env scripts/comprobar-conexion.js
```

Iniciar la aplicación:

```bash
node --env-file=.env src/index.js
```

Una vez iniciado el servidor, acceder desde el navegador a:

`http://localhost:3000`

## 5. Capas del proyecto

- **Modelo:** `src/modelos/reserva.js`. Define el esquema de reservas y las reglas del modelo.
- **Servicio de reservas:** `src/servicios/reservas.js`. Realiza las operaciones asíncronas sobre MongoDB, incluyendo la búsqueda, el filtrado, el ordenamiento y la paginación de reservas.
- **Servicio de criterios:** `src/servicios/criterios-reservas.js`. Lee, normaliza y valida los parámetros de consulta recibidos desde la web y la API.
- **Controladores:** `src/controladores/`. Procesan las solicitudes y preparan las respuestas correspondientes para el sitio web y la API.
- **Middleware:** `src/middlewares/`. Valida las solicitudes y gestiona los errores.
- **Rutas:** `src/rutas/`. Define las rutas del sitio y de la API.
- **Aplicación:** `src/app.js`. Configura Express, las vistas, los middlewares y las rutas.
- **Inicio:** `src/index.js`. Establece la conexión con MongoDB e inicia el servidor.

El sitio web y la API utilizan la misma base de datos y comparten la lógica de búsqueda mediante el servicio de reservas.

Los controladores no realizan operaciones directas sobre MongoDB. Reutilizan los métodos del servicio de reservas.

Los criterios de consulta se validan mediante `leerCriterios`, evitando parámetros desconocidos, repetidos o con valores no permitidos.

## 6. Campos y reglas de validación

### Campos de las reservas

| Campo | Regla |
|---|---|
| `estudiante` | Texto obligatorio y con `trim`. |
| `email` | Texto obligatorio, con `trim` y presencia de `@`. |
| `sala` | `Sala Norte`, `Sala Sur` o `Sala Multimedia`. |
| `fecha` | Texto obligatorio y con `trim`. |
| `turno` | `Mañana`, `Tarde` o `Noche`. |
| `personas` | Número entero entre 1 y 6. |
| `estado` | `pendiente` o `confirmada`; valor predeterminado `pendiente` al crear. |

Se mantienen las validaciones de creación, edición completa, actualización parcial y eliminación heredadas de los trabajos anteriores.

### Parámetros de búsqueda y consulta

Los siguientes parámetros se reciben mediante la URL, tanto en el sitio web como en la API:

| Parámetro | Descripción | Regla |
|---|---|---|
| `q` | Búsqueda por nombre del estudiante. | Texto de hasta 60 caracteres. Busca coincidencias parciales, sin distinguir mayúsculas y minúsculas. |
| `sala` | Filtro por sala. | Texto de hasta 80 caracteres. La coincidencia es exacta. |
| `orden` | Criterio de ordenamiento. | `estudiante`, `personas-asc` o `personas-desc`. |
| `pagina` | Número de página solicitada. | Número entero entre 1 y 1000. |
| `limite` | Cantidad de resultados por página. | Número entero entre 1 y 20. Valor predeterminado: 2. |

### Valores predeterminados

Cuando no se envían parámetros, se utilizan los siguientes valores:

- `q`: cadena vacía.
- `sala`: cadena vacía.
- `orden`: `estudiante`.
- `pagina`: `1`.
- `limite`: `2`.

Los parámetros `q` y `sala` se recortan mediante `trim`. Si están vacíos, no aplican restricciones a los resultados.

### Reglas de búsqueda y filtrado

- La búsqueda `q` utiliza coincidencias parciales sobre el nombre del estudiante.
- La búsqueda no distingue entre mayúsculas y minúsculas, pero sí distingue acentos.
- Los caracteres especiales de expresiones regulares se escapan para que se interpreten literalmente.
- El filtro `sala` utiliza coincidencia exacta después de eliminar los espacios externos.
- Los filtros de búsqueda y sala se aplican antes del ordenamiento y la paginación.

### Reglas de ordenamiento

Se admiten tres criterios:

- `estudiante`: orden alfabético por nombre del estudiante.
- `personas-asc`: cantidad de personas en orden ascendente.
- `personas-desc`: cantidad de personas en orden descendente.

En todos los casos se utiliza `_id` como criterio secundario para mantener un orden estable cuando existen valores iguales.

### Reglas de paginación

- La paginación comienza en la página 1.
- El límite predeterminado es de 2 reservas por página.
- El límite máximo permitido es de 20 reservas por página.
- Se calcula el total de resultados utilizando los mismos filtros de búsqueda.
- La cantidad de páginas se obtiene a partir del total y del límite solicitado.
- Cuando no existen coincidencias, se devuelve una lista vacía y `paginas` es 0.
- Si se solicita una página fuera del rango disponible, se devuelve una lista vacía sin generar un error 404.

### Validación de parámetros

Se rechazan las solicitudes que contienen:

- Parámetros desconocidos.
- Parámetros repetidos.
- Valores que no sean texto.
- Búsquedas `q` superiores a 60 caracteres.
- Filtros `sala` superiores a 80 caracteres.
- Criterios de ordenamiento no permitidos.
- Números de página que no sean enteros o estén fuera del rango permitido.
- Límites que no sean enteros o estén fuera del rango permitido.

Los errores de validación responden con `400 Bad Request`. La API devuelve una respuesta JSON y el sitio web muestra una página de error HTML.

## 7. Contratos HTTP

Base de la API:

```text
http://localhost:3000/api/reservas
```

### Operaciones de la API

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/api/reservas` | Listado de reservas. Conserva el contrato anterior. |
| GET | `/api/reservas/consulta` | Búsqueda, filtrado, ordenamiento y paginación. |
| GET | `/api/reservas/:id` | Consulta individual. |
| POST | `/api/reservas` | Creación de una reserva. |
| PUT | `/api/reservas/:id` | Reemplazo completo. |
| PATCH | `/api/reservas/:id` | Actualización parcial. |
| DELETE | `/api/reservas/:id` | Eliminación física. |

Se mantienen las operaciones y validaciones heredadas de los trabajos anteriores.

### Consulta de reservas mediante la API

**GET `/api/reservas/consulta`**

Permite buscar reservas por nombre del estudiante, filtrar por sala, ordenar los resultados y recorrerlos mediante paginación.

Admite los siguientes parámetros de consulta:

- `q`: texto para buscar coincidencias parciales en el nombre del estudiante.
- `sala`: sala específica.
- `orden`: criterio de ordenamiento.
- `pagina`: número de página.
- `limite`: cantidad de resultados por página.

Ejemplo de solicitud:

```text
GET /api/reservas/consulta?q=ana&sala=Sala%20Norte&orden=personas-asc&pagina=1&limite=2
```

La respuesta tiene el siguiente formato:

```json
{
  "datos": [
    {
      "id": "identificador",
      "estudiante": "Ana Alba",
      "email": "ana.alba@example.com",
      "sala": "Sala Norte",
      "fecha": "2026-11-18",
      "turno": "Mañana",
      "personas": 1,
      "estado": "pendiente"
    }
  ],
  "pagina": 1,
  "limite": 2,
  "total": 3,
  "paginas": 2
}
```

Los valores del ejemplo son ilustrativos.

La respuesta incluye:

- `datos`: reservas correspondientes a la página solicitada.
- `pagina`: número de página actual.
- `limite`: cantidad máxima de resultados por página.
- `total`: cantidad total de reservas que coinciden con los filtros.
- `paginas`: cantidad total de páginas disponibles.

La consulta responde `200 OK`, incluso cuando no existen coincidencias o la página solicitada está fuera del rango disponible. En esos casos, `datos` es un arreglo vacío.

Los parámetros inválidos, repetidos o desconocidos producen `400 Bad Request`, con un mensaje de error en formato JSON.

### Consulta de reservas desde la web

La ruta **GET `/reservas`** permite realizar las mismas operaciones de búsqueda, filtrado, ordenamiento y paginación desde el navegador.

La página incluye:

- Campo de búsqueda por nombre del estudiante.
- Selector de sala.
- Selector de ordenamiento.
- Selector de cantidad de resultados por página.
- Botón para realizar la búsqueda.
- Opción para limpiar los criterios.
- Navegación entre páginas anteriores y siguientes.

Los criterios seleccionados se conservan al cambiar de página. Al realizar una nueva búsqueda o modificar los filtros, la consulta comienza nuevamente desde la página 1.

Cuando no existen coincidencias, se muestra un mensaje informativo. Si se solicita una página fuera del rango disponible, se informa la situación y se ofrece volver a la primera página conservando los criterios de búsqueda.

### Respuestas de error

- `400 Bad Request`: parámetros, identificadores o datos inválidos.
- `404 Not Found`: reserva inexistente.
- `500 Internal Server Error`: error inesperado con un mensaje seguro.

La API devuelve errores en formato JSON y el sitio web presenta las respuestas mediante páginas HTML.

### Compartición de la lógica

La búsqueda desde la web y la API utiliza el mismo servicio de reservas y los mismos criterios de consulta.

No se realizan solicitudes HTTP internas entre los controladores. Ambos acceden directamente a la lógica compartida del servicio.

## 8. Solicitudes y pruebas realizadas

Se realizaron pruebas desde el navegador y Postman para verificar las nuevas funcionalidades de búsqueda y consulta, así como la continuidad del funcionamiento heredado.

### Pruebas de búsqueda y filtrado

- Se realizó una búsqueda por nombre de estudiante utilizando el parámetro `q`.
- Se comprobó que la búsqueda parcial no distingue mayúsculas y minúsculas.
- Se filtraron las reservas por sala mediante el parámetro `sala`.
- Se combinaron los criterios de búsqueda por estudiante y sala.
- Se verificó que los parámetros vacíos no restrinjan los resultados.
- Se comprobó que los caracteres especiales se interpreten literalmente, incluyendo `+`, `[` y `.*`.
- Se verificó que una búsqueda sin coincidencias responda correctamente sin generar errores.

### Pruebas de ordenamiento

- Se comprobó el orden alfabético predeterminado por estudiante.
- Se verificó el orden ascendente por cantidad de personas mediante `personas-asc`.
- Se verificó el orden descendente por cantidad de personas mediante `personas-desc`.
- Se comprobó que los resultados mantengan un orden estable cuando existen valores iguales.

### Pruebas de paginación

- Se verificó la paginación predeterminada de dos reservas por página.
- Se consultaron las distintas páginas disponibles.
- Se comprobó que el total de resultados y la cantidad de páginas sean correctos.
- Se verificó que los filtros y el ordenamiento se mantengan al navegar entre páginas.
- Se comprobó que una nueva búsqueda desde la web comience nuevamente desde la primera página.
- Se solicitó una página fuera del rango disponible y se verificó que la API respondiera `200 OK` con un arreglo vacío.
- Se comprobó que la web informe cuando la página solicitada está fuera del rango y permita volver a la primera página conservando los criterios.

### Pruebas de validación de parámetros

Se enviaron solicitudes con parámetros inválidos para comprobar que fueran rechazadas correctamente:

- Número de página igual a cero.
- Límite superior al máximo permitido.
- Criterio de ordenamiento no permitido.
- Parámetro desconocido.
- Parámetro repetido.
- Búsqueda sin coincidencias.

Las solicitudes con parámetros inválidos respondieron `400 Bad Request` con mensajes de error en formato JSON desde la API y HTML desde la web.

### Pruebas de continuidad de la API

- Se comprobó que `GET /api/reservas` conservara su contrato anterior.
- Se verificó que el listado original continuara devolviendo los resultados con su información de paginación.
- Se consultó una reserva individual mediante `GET /api/reservas/:id`.
- Se comprobó que la nueva ruta `/api/reservas/consulta` funcionara independientemente del listado anterior.

### Pruebas de continuidad del CRUD

Se utilizó una reserva ficticia adicional para comprobar las operaciones existentes:

- Se creó una reserva desde el formulario web.
- Se realizó una edición completa de sus datos.
- Se modificó parcialmente su estado.
- Se eliminó la reserva.
- Se comprobó que, después de eliminarla, el listado volviera a contener únicamente las seis reservas de prueba originales.

### Verificaciones finales

- Se ejecutó `npm run check` y Prettier y ESLint finalizaron sin errores.
- Se ejecutó `node --env-file=.env scripts/comprobar-conexion.js` y se confirmó la conexión con MongoDB Atlas.
- Se reinició el servidor y se comprobó que las seis reservas continuaran almacenadas.
- Se repitió la consulta de la API después del reinicio y se verificaron los resultados y la paginación.

Las pruebas se documentaron mediante capturas de pantalla almacenadas en la carpeta `evidencias`.

## 9. Persistencia de datos

La aplicación utiliza MongoDB Atlas para almacenar las reservas de manera persistente.

El proyecto trabaja con la base de datos `reservas_salas_u13` y la colección `reservas`.

Se realizaron las siguientes comprobaciones:

- Se verificó la creación y consulta de reservas.
- Se comprobó que los filtros de búsqueda y ordenamiento consulten los datos almacenados en MongoDB.
- Se verificó que la paginación utilice el total de registros que coinciden con los criterios de búsqueda.
- Se comprobó que la edición completa, la actualización parcial y la eliminación continúen funcionando.
- Se reinició el servidor y se verificó que las seis reservas de prueba originales permanecieran almacenadas.
- Se repitió la consulta de la API después del reinicio y se comprobó que los resultados y la paginación fueran correctos.

Las pruebas confirmaron que la información permanece almacenada en MongoDB Atlas después de reiniciar la aplicación.

## 10. Evidencias

En la carpeta `evidencias` se incluyen capturas de pantalla que documentan las pruebas realizadas durante el desarrollo del TP13.

Las evidencias muestran:

### Búsqueda y filtrado
- Búsqueda de reservas por nombre del estudiante desde la API y la web.
- Combinación de búsqueda por estudiante y filtro por sala.
- Búsqueda con caracteres especiales interpretados literalmente.
- Consultas sin coincidencias.
- Consulta con parámetros vacíos.

### Ordenamiento y paginación
- Ordenamiento ascendente por cantidad de personas.
- Consulta de páginas diferentes desde la API.
- Navegación entre páginas desde la web.
- Conservación de los criterios de búsqueda al cambiar de página.
- Consulta de una página fuera del rango disponible, tanto desde la API como desde la web.

### Validación de parámetros
- Rechazo de números de página inválidos.
- Rechazo de límites fuera del rango permitido.
- Rechazo de parámetros desconocidos.
- Rechazo de parámetros repetidos.
- Rechazo de criterios de ordenamiento no permitidos.

### Continuidad de la API y del CRUD
- Funcionamiento del listado original `GET /api/reservas`.
- Consulta individual mediante `GET /api/reservas/:id`.
- Creación, edición completa, actualización parcial y eliminación de una reserva ficticia adicional.
- Conservación de las seis reservas originales después de las pruebas.

### Verificaciones finales
- Ejecución de `npm run check` sin errores.
- Conexión correcta con MongoDB Atlas.
- Inicio del servidor después del reinicio.
- Persistencia de las seis reservas después de reiniciar el servidor.

Las capturas permiten verificar el funcionamiento de las nuevas funcionalidades y la continuidad de las operaciones existentes.