# Dashboard de Nómina – NETTplus

Control de asistencia del personal a partir de las marcaciones del biométrico **Z-BioTime**.

**Tecnologías:** React, Vite, Node.js, Express, PostgreSQL, Docker

[Ver el prototipo en Figma »](https://www.figma.com/proto/jNwRc6DI1ZMyOKz4fdVPdn/Nettplus---Dashboard-de-N%C3%B3mina?node-id=2-13&p=f&t=aNenLshZD4AB6bvV-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A13&show-proto-sidebar=1)

---

## Descripción

**Dashboard de Nómina NETTplus** es un sistema web que ayuda al área de Recursos Humanos a controlar la asistencia del
personal. Toma los archivos Excel que exporta el biométrico **Z-BioTime** (marcaciones, permisos y horas extra), los
guarda en una base de datos y arma con ellos reportes diarios, reportes por período de corte y un panel principal con
los indicadores más importantes.

## Objetivo

Reemplazar el control manual de asistencia en hojas de Excel por un sistema que importe las marcaciones, aplique las
reglas de la empresa y entregue reportes confiables para Recursos Humanos y Contabilidad.

## Funcionalidades

Esta sección crece con cada parte del sistema que se termina.

| Área | Qué permite |
|---|---|
| **Acceso** | Iniciar sesión con usuario y contraseña, con permisos según el rol y bloqueo temporal tras varios intentos fallidos. |
| **Cuenta** | Menú lateral según los permisos del rol y cambio de contraseña desde Configuración. |
| **Importar marcaciones** | Cargar el reporte de marcaciones de Z-BioTime, que trae **una hoja por empleado**. Valida cada fila, indica la hoja de cada error, registra a los empleados nuevos y no duplica marcaciones. |
| **Bitácora** | Ver el resultado de cada carga: filas leídas, importadas, duplicadas y con error. |
| **Feriados** | Administrar el calendario de feriados nacionales (incluye 2026 y 2027) y sus traslados. |
| **Permisos y ausencias** | Importar el reporte de permisos de Z-BioTime: vacaciones, permisos médicos, personales y otros, con su estado de aprobación, y verlos en una pantalla aparte filtrando por estado o colaborador. |
| **Reporte diario** | Asistencia de un día: presentes, permisos, vacaciones, feriados, fines de semana, marcaciones incompletas y posibles faltas, con filtros por departamento y colaborador. Muestra las marcaciones registradas frente a las esperadas (por ejemplo, 2/4). |
| **Horas extra** | Importar el reporte de horas extra de Z-BioTime con su tipo (suplementaria o extraordinaria) y su estado, y verlas junto a los permisos en "Ver solicitudes". |
| **Marcaciones por empleado** | Buscar a un colaborador y ver sus marcaciones día por día, con filtro de fechas. |
| **Vacaciones** | Ver quién está de vacaciones ahora, quién sale pronto y quién ya las tomó. |
| **Reporte por período** | Consolidado por colaborador del período de corte en el formato de Contabilidad: horas suplementarias y extraordinarias aprobadas, horas de ausentismo aprobadas, días de vacaciones y observaciones (días a descontar y permisos sin aprobar). Se exporta a Excel con el mismo formato que usa Contabilidad. Lo ven RR.HH. y Contabilidad. |
| **Horarios de turno** | Importar la planificación semanal de horarios desde Excel (una hoja por semana, dos tramos por día o día libre), y consultarla aparte, por semana, agencia y colaborador. Los horarios no se editan en el sistema: siempre vienen del Excel. |
| **Panel principal** | Resumen del período de corte con gráficos: asistencia y puntualidad frente al período anterior, ausentismo, horas extra (suplementarias y extraordinarias), índice de rotación general y por área, colaboradores con más atrasos, personal por área y alertas (marcaciones incompletas, solicitudes pendientes, menos de 160 horas y atrasos). |

## Roles

| Rol | Permisos |
|---|---|
| **Recursos Humanos / Desarrollo Organizacional** | Acceso completo: importar archivos, administrar feriados y ver todos los reportes. |
| **Contabilidad** | Solo consulta el reporte por período. |

## Reglas de negocio

Se agregan a medida que el sistema las aplica.

- **Zona horaria:** todas las fechas y horas usan la hora de Ecuador (`America/Guayaquil`).
- **Feriados:** un día feriado no genera faltas. Si el feriado se traslada, cuenta la fecha trasladada.
- **Permisos:** solo un permiso **aprobado** justifica la ausencia; uno pendiente o rechazado no.
- **Horas extra:** solo cuentan las **aprobadas**. Se separan en **suplementarias** (50 %: de lunes a viernes, después de la jornada de 8 horas y hasta las 23:59) y **extraordinarias** (100 %: de 00:00 a 06:00, fines de semana y feriados).
- **Período de corte:** del día 21 de un mes al día 20 del siguiente.
- **Horarios:** cada día tiene hasta **dos tramos** (mañana y tarde, con el almuerzo en medio) o es **libre**. Una semana empieza en lunes. Si se vuelve a importar una semana, los días que cambiaron se reemplazan por lo que trae el archivo.
- **Atrasos:** se compara la primera marcación del día con la entrada del horario y, si el día tiene las 4 marcaciones, el regreso del almuerzo con la entrada de la tarde. Hay **5 minutos de tolerancia**; pasado ese tiempo se cuenta el atraso completo. Un permiso por horas aprobado ese día lo justifica.
- **Asistencia y puntualidad:** asistencia = días con marcaciones ÷ días planificados (sin contar los cubiertos por permisos o vacaciones aprobadas). Puntualidad = días sin atrasos ÷ días con marcaciones.
- **Menos de 160 horas:** al cerrar el período se alerta a quien trabajó menos de 160 horas, o menos de lo planificado si su jornada es más corta (medio tiempo); mientras está abierto se proyecta con lo trabajado más lo que aún tiene planificado.
- **Rotación de personal:** ((ingresos + salidas) ÷ 2) ÷ personal promedio × 100. Mientras NETTplus define cómo informar las salidas, se deducen de las marcaciones: un **ingreso** es quien marca por primera vez (después de la primera semana con datos) y una **salida** es quien deja de marcar más de una semana sin permisos ni vacaciones aprobadas. Desde su salida, esa persona ya no cuenta como ausente.
- **Marcaciones:** se esperan **2 por cada tramo** del horario de ese día: 4 en una jornada con almuerzo (entrada, salida al almuerzo, regreso y salida) y 2 en una jornada continua o de medio tiempo. Sin horario cargado: 4 en día laborable y 2 en sábado, domingo o feriado. Un día con menos sale como marcación incompleta en los reportes y en el panel; un día marcado como libre en el horario no cuenta como falta. Si ese día hay horarios cargados y una persona no tiene, se entiende que no estaba trabajando (todavía no entraba o ya salió) y sale como **Sin horario**, no como posible falta.
- **Consolidado por período:** solo suma horas extra y permisos **aprobados**. El ausentismo se informa en **horas y minutos** (8 h por día laborable, o los minutos del permiso por horas, hasta 8 h); las vacaciones, en días laborables. Un **día a descontar** es un día que la persona debía trabajar según su horario (sin horarios cargados, de lunes a viernes que no sea feriado), sin marcaciones y sin permiso aprobado; solo se cuenta entre su primera marcación y su salida, y hasta el último día con marcaciones cargadas. Los permisos pendientes o rechazados salen en Observaciones.

## Pantallas del sistema

Pantallas terminadas hasta ahora:

- Inicio de sesión
- Configuración de la cuenta
- Importar marcaciones, con su bitácora
- Feriados
- Reporte diario
- Marcaciones por empleado
- Permisos y horas extra: importar y ver solicitudes
- Vacaciones
- Reporte por período
- Panel principal
- Horarios de turno: importar y ver horarios

Las pantallas que todavía no están terminadas aparecen en el menú como **"En construcción"**. El diseño completo, con
sus estados de error y de carga, está en el [prototipo de Figma](https://www.figma.com/proto/jNwRc6DI1ZMyOKz4fdVPdn/Nettplus---Dashboard-de-N%C3%B3mina?node-id=2-13&p=f&t=aNenLshZD4AB6bvV-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A13&show-proto-sidebar=1).

## Próximas funciones

Ya están diseñadas en el prototipo de Figma y se programarán después:

- Validación de horas extra con los motivos de rechazo de Talento Humano.
- Rol de jefe de área, con el reporte diario de su equipo.

## Arquitectura

```
  Z-BioTime (biométrico)
          │  exporta Excel
          ▼
  ┌──────────────────┐   HTTP    ┌──────────────────┐   SQL    ┌──────────────┐
  │     Frontend     │ ───────►  │     Backend      │ ───────► │  PostgreSQL  │
  │  React + Vite    │ ◄───────  │ Node.js + Express│ ◄─────── │  (en Docker) │
  └──────────────────┘   JSON    └──────────────────┘          └──────────────┘
```

## Tecnologías

| Capa | Tecnologías | Para qué se usan |
|---|---|---|
| **Frontend** | React con Vite | Construir las pantallas |
| | React Router | Navegar entre páginas |
| | Axios | Comunicar el frontend con el backend |
| | Bootstrap | Diseño, personalizado con los colores de NETTplus |
| | Recharts | Gráficos del panel principal |
| **Backend** | Node.js con Express | Servidor y API |
| | Multer | Subir el Excel, validando tipo y tamaño |
| | ExcelJS | Leer los Excel de Z-BioTime |
| | Zod | Validar los datos de cada fila y de cada formulario |
| | bcrypt y JSON Web Token | Contraseñas cifradas, sesiones y permisos por rol |
| | dotenv y cors | Variables secretas y comunicación con el frontend |
| | dayjs | Fechas y horas con la zona horaria de Ecuador |
| **Base de datos** | PostgreSQL 18 en Docker | Usuarios, empleados, marcaciones, feriados, permisos, horas extra y bitácora |
| | pg y Knex | Conexión, importación por lotes con transacciones y migraciones |
| **Herramientas** | Git y GitHub, VS Code, Postman | Control de versiones, editor y pruebas de la API |

## Modelo de la base de datos

Este es el modelo relacional completo del sistema. Las tablas se crean con migraciones de Knex
(`backend/migrations/`), que se agregan a medida que se programa cada módulo.

```mermaid
erDiagram
    roles ||--o{ usuarios : "tiene"
    usuarios |o--o{ importaciones : "realiza"
    departamentos |o--o{ empleados : "agrupa"
    cargos |o--o{ empleados : "ocupa"
    importaciones ||--o{ errores_importacion : "registra"
    empleados ||--o{ marcaciones : "marca"
    importaciones |o--o{ marcaciones : "carga"
    empleados ||--o{ permisos : "solicita"
    tipos_permisos ||--o{ permisos : "clasifica"
    empleados ||--o{ horas_extra : "solicita"
    importaciones |o--o{ horas_extra : "carga"
    empleados ||--o{ horarios : "planifica"
    importaciones |o--o{ horarios : "carga"
    empleados ||--o{ asignaciones_turnos : "recibe"
    turnos ||--o{ asignaciones_turnos : "se asigna"
    empleados ||--o{ asistencias_diarias : "tiene"
    turnos |o--o{ asistencias_diarias : "aplica"
    feriados |o--o{ asistencias_diarias : "marca"

    roles {
        smallint id PK
        varchar codigo UK
        varchar nombre
    }
    usuarios {
        int id PK
        varchar usuario UK
        varchar nombre
        varchar clave_hash
        smallint rol_id FK
        boolean activo
        timestamptz creado_en
    }
    departamentos {
        int id PK
        varchar codigo UK
        varchar nombre UK
        boolean activo
    }
    cargos {
        int id PK
        varchar codigo UK
        varchar nombre UK
        boolean activo
    }
    empleados {
        int id PK
        varchar codigo_biometrico UK
        varchar nombres
        varchar apellidos
        int departamento_id FK
        int cargo_id FK
        boolean activo
    }
    importaciones {
        int id PK
        varchar tipo "marcaciones, permisos u horas extra"
        varchar nombre_archivo
        varchar hash_archivo
        varchar estado
        int total_registros
        int registros_procesados
        int registros_error
        int usuario_id FK
        text observaciones
        timestamptz creado_en
    }
    errores_importacion {
        int id PK
        int importacion_id FK
        int numero_fila
        varchar tipo
        text mensaje
        jsonb datos
    }
    marcaciones {
        int id PK
        int empleado_id FK
        int importacion_id FK
        timestamptz fecha_hora
        varchar tipo_marcacion
        varchar tipo_dispositivo
        varchar fuente_datos
    }
    tipos_permisos {
        int id PK
        varchar codigo UK
        varchar nombre
        boolean activo
    }
    permisos {
        int id PK
        int empleado_id FK
        int tipo_permiso_id FK
        date fecha_inicio
        date fecha_fin
        time hora_inicio
        time hora_fin
        int minutos_solicitados
        text motivo
        varchar estado "pendiente, aprobado o rechazado"
        varchar aprobador_nombre
    }
    horas_extra {
        int id PK
        int empleado_id FK
        int importacion_id FK
        varchar tipo "suplementaria o extraordinaria"
        timestamptz inicio
        timestamptz fin
        int minutos
        text razon
        varchar estado
        timestamptz solicitada_en
    }
    horarios {
        int id PK
        int empleado_id FK
        date fecha
        varchar agencia
        boolean libre
        time entrada_1
        time salida_1
        time entrada_2
        time salida_2
        int minutos_planificados
        int importacion_id FK
    }
    feriados {
        int id PK
        varchar nombre
        date fecha_original
        date fecha_trasladada
        boolean activo
    }
    turnos {
        int id PK
        varchar codigo UK
        varchar nombre
        time hora_entrada
        time hora_salida
        int tolerancia_minutos
        boolean activo
    }
    asignaciones_turnos {
        int id PK
        int empleado_id FK
        int turno_id FK
        date fecha_desde
        date fecha_hasta
    }
    asistencias_diarias {
        int id PK
        int empleado_id FK
        date fecha
        int turno_id FK
        int feriado_id FK
        time primera_entrada
        time ultima_salida
        int minutos_trabajados
        int minutos_atraso
        int minutos_falta
        int minutos_extra
        varchar estado
    }
```

| Grupo | Tablas | Para qué |
|---|---|---|
| **Acceso** | `roles`, `usuarios` | Quién entra al sistema y con qué permisos |
| **Personal** | `departamentos`, `cargos`, `empleados` | Colaboradores, identificados por su código del biométrico |
| **Importación** | `importaciones`, `errores_importacion` | Bitácora de cada carga de Excel y sus errores fila por fila |
| **Datos de Z-BioTime** | `marcaciones`, `tipos_permisos`, `permisos`, `horas_extra` | Lo que se importa de los reportes del biométrico |
| **Calendario y asistencia** | `feriados`, `horarios`, `turnos`, `asignaciones_turnos`, `asistencias_diarias` | Feriados, horario planificado de cada colaborador por día y el resumen diario de asistencia |

`empleados` es la tabla central: marcaciones, permisos, horas extra, turnos y asistencia apuntan a un colaborador. `horarios`
guarda el horario planificado de cada día (se importa del Excel de planificación); `turnos`, `asignaciones_turnos` y
`asistencias_diarias` se usarán en los módulos de atrasos y consolidado.

## Estructura del proyecto

```
proyecto-netplus-nomina/
├── backend/              # API con Node.js y Express
│   ├── migrations/       # Tablas de la base de datos (Knex)
│   ├── seeds/            # Datos iniciales
│   ├── src/
│   ├── .env.example      # Plantilla de configuración
│   └── Dockerfile
├── frontend/             # Interfaz con React y Vite
│   ├── src/
│   ├── nginx.conf        # Servidor de la app compilada (Docker)
│   └── Dockerfile
├── docker-compose.yml    # Base de datos + API + frontend
├── .gitignore
└── README.md
```

## Cómo ejecutar el proyecto en una computadora nueva

Hay dos formas. **Para presentar o probar el sistema usa la opción A (Docker)**: no hace falta instalar Node.js ni
PostgreSQL, y la base de datos se crea sola.

| | Opción A: Docker | Opción B: modo desarrollo |
|---|---|---|
| Para qué | Presentar o usar el sistema | Programar con recarga automática |
| Necesitas | Git y Docker Desktop | Git, Docker Desktop y Node.js 24 |
| Base de datos | En Docker, se crea sola | En Docker, se crea sola |
| Backend y frontend | En Docker | En tu equipo con `npm run dev` |

### 1. Instalar los programas

| Programa | Descarga | Comprobar en la terminal |
|---|---|---|
| **Git** | https://git-scm.com/downloads | `git --version` |
| **Docker Desktop** | https://www.docker.com/products/docker-desktop/ | `docker compose version` |
| **Node.js 24 LTS** (solo opción B) | https://nodejs.org | `node -v` y `npm -v` |

- **Windows:** al instalar Docker Desktop deja activada la opción **WSL 2**. Usa la terminal **Git Bash** para los comandos de esta guía.
- **Linux:** después de instalar Docker, abre Docker Desktop (o inicia el servicio de Docker) antes de seguir.
- Docker Desktop debe estar **abierto** cada vez que vayas a levantar el sistema.

### 2. Descargar el proyecto

```bash
git clone https://github.com/BryanVilla2000/proyecto-netplus-nomina.git
cd proyecto-netplus-nomina
```

### 3. Crear el archivo de configuración

El archivo `backend/.env` guarda las claves y **nunca se sube a GitHub**. Se crea a partir de la plantilla:

```bash
cp backend/.env.example backend/.env
```

> En PowerShell o CMD de Windows: `copy backend\.env.example backend\.env`

Abre `backend/.env` con VS Code y completa estos valores:

| Variable | Qué poner |
|---|---|
| `DB_PASSWORD` | La clave que tendrá la base de datos (inventa una) |
| `JWT_SECRET` | Texto aleatorio de **mínimo 32 caracteres** (ver abajo cómo generarlo) |
| `SEED_PASSWORD_RRHH` | Clave del usuario `RecursosHumano` (mínimo 8 caracteres) |
| `SEED_PASSWORD_CONTABILIDAD` | Clave del usuario `contabilidad` (mínimo 8 caracteres) |

Para generar el `JWT_SECRET`, si tienes Node.js:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Si no tienes Node.js, escribe cualquier texto largo sin espacios, de más de 32 caracteres.

El resto de valores (`PORT`, `FRONTEND_URL`, `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_NAME`) puede quedarse como viene.

### Opción A: levantar todo con Docker

```bash
docker compose up -d --build
```

La primera vez tarda unos minutos porque descarga las imágenes y compila la app. Al arrancar, el backend:

1. espera a que la base de datos esté lista,
2. crea o actualiza las tablas (`npm run migrate`),
3. crea los usuarios y carga los feriados de 2026 y 2027 (`npm run seed`),
4. levanta la API.

Comprueba que los tres servicios estén en `Up`:

```bash
docker compose ps
```

Luego abre **http://localhost:5173** e inicia sesión:

| Usuario | Contraseña | Qué puede hacer |
|---|---|---|
| `RecursosHumano` | la de `SEED_PASSWORD_RRHH` | Todo el sistema |
| `contabilidad` | la de `SEED_PASSWORD_CONTABILIDAD` | Solo el reporte por período |

**La base de datos empieza sin marcaciones.** Para ver datos en los reportes y el panel, entra como `RecursosHumano` y carga los Excel exportados de Z-BioTime en **Importar marcaciones**, **Permisos y horas extra → Importar** y **Horarios de turno → Importar**.

#### Comandos de uso diario

| Para | Comando |
|---|---|
| Levantar el sistema | `docker compose up -d` |
| Ver si está corriendo | `docker compose ps` |
| Ver el registro del backend | `docker compose logs -f backend` |
| Apagar (los datos se conservan) | `docker compose down` |
| Aplicar cambios del código o de `.env` | `docker compose up -d --build` |
| Borrar la base de datos y empezar de cero | `docker compose down -v` y luego `docker compose up -d --build` |

| Servicio | Dirección |
|---|---|
| Aplicación | http://localhost:5173 |
| API | http://localhost:4000/api |
| Base de datos (pgAdmin, DBeaver) | `localhost`, puerto `5433`, con `DB_USER`, `DB_PASSWORD` y `DB_NAME` del `.env` |

### Opción B: modo desarrollo

La base de datos sigue en Docker, y el backend y el frontend corren en tu equipo con recarga automática al guardar.

```bash
# 1) Solo la base de datos
docker compose up -d db

# 2) Backend (en una terminal)
cd backend
npm install
npm run migrate
npm run seed
npm run dev          # API en http://localhost:4000

# 3) Frontend (en otra terminal)
cd frontend
npm install
npm run dev          # App en http://localhost:5173
```

En este modo el backend se conecta a la base de Docker por `localhost:5433`: en `backend/.env` usa `DB_HOST=localhost`
y `DB_PORT=5433`.

No se pueden usar las dos opciones a la vez, porque las dos usan los puertos 4000 y 5173. Para pasar de la A a la B:
`docker compose stop backend frontend`.

### Problemas comunes

| Problema | Causa y solución |
|---|---|
| `Cannot connect to the Docker daemon` o `failed to connect to the docker API` | Docker Desktop está cerrado. Ábrelo, espera a que diga que está corriendo y repite el comando. |
| `port is already allocated` (4000, 5173 o 5433) | Otro programa usa ese puerto, por ejemplo un `npm run dev` abierto u otro contenedor. Ciérralo, o detén el contenedor con `docker ps` y `docker stop <nombre>`. |
| El backend se reinicia una y otra vez | Falta algo en `backend/.env`. Revisa `docker compose logs backend`: dice qué variable falta (por ejemplo, `JWT_SECRET` con menos de 32 caracteres). |
| "Usuario o contraseña incorrectos" | La clave es la de `SEED_PASSWORD_RRHH` o `SEED_PASSWORD_CONTABILIDAD` del `.env`. Si la cambiaste en el `.env`, aplica con `docker compose up -d --build`. |
| Cambié la contraseña en Configuración y volvió a la anterior | Al arrancar, el backend vuelve a poner en los usuarios la clave del `.env`. Para cambiarla de forma permanente, cámbiala en el `.env`. |
| Cambié `DB_USER`, `DB_PASSWORD` o `DB_NAME` y la base no conecta | La base ya se había creado con los valores anteriores. Si no tienes datos que conservar: `docker compose down -v` y `docker compose up -d --build`. |
| En Windows, errores de `WSL` al abrir Docker | Abre PowerShell como administrador, ejecuta `wsl --update` y reinicia la computadora. |

## Identidad de marca

Colores corporativos de NETTplus, según el Manual de Marca 2026:

| Color | Código |
|---|---|
| Azul | `#233A84` |
| Verde | `#73B542` |
| Amarillo | `#FDEA18` |

## Integrantes

| Integrante | Responsabilidad |
|---|---|
| Johan Wang | Seguridad, menú y panel principal |
| Bryan Michael Villa Camacho | Estructura del proyecto, Docker e importación de datos desde Z-BioTime |
| Eimer Armijos | Feriados, reportes y vacaciones |
