# API de muestras planetarias

Servidor NestJS para catalogar muestras geológicas y anomalías biológicas, con API REST y API GraphQL.

## Instalación y ejecución

Requiere Node.js 22.12 o superior.

```bash
npm install
npm run start:dev
```

El servidor escucha en `http://localhost:3000` (variable `PORT` para cambiarlo). Los datos se guardan en `data/samples.json`.

## Interfaz web

`@nestjs/serve-static` (configurado en `src/app.module.ts`) sirve la carpeta `public/` desde el mismo servidor. Con la app corriendo, abre `http://localhost:3000/` para listar, filtrar, crear, editar y eliminar muestras usando la API REST.

- `public/index.html`: estructura de la página.
- `public/css/styles.css`: estilos.
- `public/js/`: módulos ES (`constants.js`, `api.js`, `ui.js`, `form.js`, `main.js`).

## Valores permitidos

| Campo | REST | GraphQL |
|---|---|---|
| `status` | `Quarantined`, `Scanning`, `Cataloged`, `Decommissioned` | `QUARANTINED`, `SCANNING`, `CATALOGED`, `DECOMMISSIONED` |
| `properties` | `Radioactive`, `Organic`, `Crystalline`, `Volatile` | `RADIOACTIVE`, `ORGANIC`, `CRYSTALLINE`, `VOLATILE` |
| `sector` | `Cráter Norte`, `Subsuelo Alpha`, `Zona Abisal` | `NORTH_CRATER`, `ALPHA_SUBSOIL`, `ABYSSAL_ZONE` |

## API REST

| Método | Ruta | Acción |
|---|---|---|
| GET | `/samples?sector=&status=` | Listar (filtros opcionales) |
| GET | `/samples/:id` | Consultar una muestra |
| POST | `/samples` | Crear |
| PATCH | `/samples/:id` | Editar parcialmente |
| DELETE | `/samples/:id` | Eliminar |

## API GraphQL

Endpoint: `POST /graphql`. Al abrirlo en el navegador se muestra GraphiQL.

```graphql
query {
  samples(sector: NORTH_CRATER, status: QUARANTINED) {
    id
    title
    description
    status
    properties
    collectedAt
    sector
  }
}

query {
  sample(id: "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d") {
    title
    status
  }
}

mutation {
  createSample(
    input: {
      title: "Roca X"
      description: "Muestra hallada junto a una fisura."
      properties: [ORGANIC]
      sector: ABYSSAL_ZONE
    }
  ) {
    id
    status
  }
}

mutation {
  updateSample(
    id: "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d"
    input: { status: CATALOGED }
  ) {
    id
    status
  }
}

mutation {
  removeSample(id: "a1b2c3d4-e5f6-4a7b-8c9d-0e1f2a3b4c5d") {
    id
  }
}
```

Los errores incluyen `extensions.code` (por ejemplo `BAD_REQUEST` o `NOT_FOUND`) y `extensions.status`.

## Programación orientada a aspectos

El registro y el manejo de errores están separados de la lógica de negocio: ni el servicio, ni el controlador, ni el resolver contienen código de logs.

| Aspecto | Archivo | Responsabilidad |
|---|---|---|
| Interceptor | `src/common/interceptors/logging.interceptor.ts` | Inicio, éxito y duración de cada operación |
| Filtro de excepciones | `src/common/filters/all-exceptions.filter.ts` | Registro de errores y formato de respuesta |
| Plugin de Apollo | `src/common/plugins/graphql-request-errors.plugin.ts` | Peticiones GraphQL rechazadas antes del resolver |
| Pipe de validación | `src/main.ts` | Validación de los datos de entrada |

El interceptor y el filtro se registran globalmente en `src/app.module.ts`.

## Logs

Se muestran en consola y se guardan en `logs/server.log`. Niveles: `LOG` para operaciones correctas, `WARN` para errores del cliente (4xx) y `ERROR` para fallos internos (con stacktrace). No se registran los cuerpos de las peticiones.
