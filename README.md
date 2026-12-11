# Dashboard de Nómina – NetPlus

Control de asistencia del personal a partir de las marcaciones del biométrico **Z-BioTime**.

**Tecnologías:** React, Vite, Node.js, Express, PostgreSQL, Docker

[Ver el prototipo en Figma »](https://www.figma.com/proto/jNwRc6DI1ZMyOKz4fdVPdn/Nettplus---Dashboard-de-N%C3%B3mina?node-id=2-13&p=f&t=aNenLshZD4AB6bvV-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A13&show-proto-sidebar=1)

---

## Descripción

**Dashboard de Nómina NetPlus** es un sistema web que ayuda al área de Recursos Humanos a controlar la asistencia del personal. Toma los archivos Excel que exporta el biométrico **Z-BioTime**, los importa a una base de datos y calcula automáticamente atrasos, faltas, horas trabajadas y horas extra. Con esos datos arma reportes diarios y por período de corte, y un panel principal con los indicadores más importantes.

## Objetivo

Reemplazar el cálculo manual de asistencia en hojas de Excel por un sistema que importe las marcaciones, aplique las reglas de la empresa y entregue reportes confiables para Recursos Humanos y Contabilidad.

## Funcionalidades

| Área | Qué permite |
|---|---|
| **Acceso** | Iniciar sesión con usuario y contraseña, con permisos según el rol. |
| **Importación** | Cargar los Excel exportados de Z-BioTime: marcaciones, permisos y horas extra, y horarios de turno. |
| **Bitácora** | Ver el resultado de cada carga: filas leídas, importadas y descartadas. |
| **Cálculos** | Atrasos, faltas, horas trabajadas y horas extra, según el horario de cada turno. |
| **Reportes** | Reporte diario, consolidado por período de corte, vacaciones y detalle de marcaciones por empleado. |
| **Exportación** | Descargar los reportes en Excel. |
| **Panel principal** | Asistencia, puntualidad, ausentismo, horas extra aprobadas, ranking de atrasos y colaboradores por área. |
| **Feriados** | Administrar el calendario de feriados, que no generan faltas ni atrasos. |
| **Avisos** | Mensajes claros ante errores: archivo con columnas inválidas, fallo al guardar, sin datos para el rango, credenciales incorrectas y datos desactualizados. |

## Roles

| Rol | Permisos |
|---|---|
| **Recursos Humanos / Desarrollo Organizacional** | Acceso completo: importar archivos, administrar feriados, revisar permisos y horas extra, y ver todos los reportes. |
| **Contabilidad** | Solo consulta el consolidado por período y lo exporta a Excel. |

## Reglas de negocio

- **Período de corte:** del día 21 de un mes al día 20 del siguiente.
- **Atrasos:** se calculan contra el horario del turno de cada colaborador (fijo, rotativo o temporal).
- **Feriados:** un día feriado no genera faltas ni atrasos.
- **Permisos:** un permiso aprobado no cuenta como falta; uno pendiente sí.
- **Horas extra:** solo se cuentan las aprobadas y respaldadas por las marcaciones.
- **Zona horaria:** todos los cálculos usan la hora de Ecuador (`America/Guayaquil`).

## Pantallas del sistema

1. Inicio de sesión
2. Panel principal
3. Reporte diario
4. Reporte por período de corte
5. Vacaciones
6. Marcaciones por empleado y detalle de marcaciones
7. Importar marcaciones
8. Permisos y horas extra
9. Horarios de turno
10. Feriados

El diseño completo, con sus estados de error y de carga, está en el [prototipo de Figma](https://www.figma.com/proto/jNwRc6DI1ZMyOKz4fdVPdn/Nettplus---Dashboard-de-N%C3%B3mina?node-id=2-13&p=f&t=aNenLshZD4AB6bvV-1&scaling=min-zoom&content-scaling=fixed&page-id=0%3A1&starting-point-node-id=2%3A13&show-proto-sidebar=1).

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
| | Bootstrap | Diseño, personalizado con los colores de NetPlus |
| | Recharts | Gráficos de asistencia y puntualidad |
| **Backend** | Node.js con Express | Servidor y API |
| | Multer | Subir el Excel, validando tipo y tamaño |
| | ExcelJS | Leer el Excel de Z-BioTime y exportar reportes |
| | Zod | Validar las columnas del archivo y los datos |
| | bcrypt y JSON Web Token | Contraseñas cifradas, sesiones y permisos por rol |
| | dotenv y cors | Variables secretas y comunicación con el frontend |
| | dayjs | Horas, atrasos y fechas con la zona horaria de Ecuador |
| **Base de datos** | PostgreSQL 18 en Docker | Usuarios, marcaciones, horarios, feriados, permisos, horas extra y bitácora |
| | pg y Knex | Conexión, importación por lotes con transacciones y migraciones |
| **Herramientas** | Git y GitHub, VS Code, Postman | Control de versiones, editor y pruebas de la API |

## Estructura del proyecto

```
netplus-nomina/
├── backend/              # API con Node.js y Express
│   ├── migrations/       # Tablas de la base de datos (Knex)
│   ├── seeds/            # Usuarios iniciales y feriados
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

Hay dos formas. **Para presentar o probar el sistema usa la opción A (Docker)**: no hace falta instalar Node.js ni PostgreSQL, y la base de datos se crea sola.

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
git clone https://github.com/BryanVilla2000/netplus-nomina.git
cd netplus-nomina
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
2. crea las tablas (`npm run migrate`),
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

**La base de datos empieza vacía** (solo usuarios y feriados). Para ver datos en los reportes y el panel, entra como `RecursosHumano` y carga los Excel exportados de Z-BioTime en **Importar marcaciones** y en **Permisos y horas extra**.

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

En este modo el backend se conecta a la base de Docker por `localhost:5433`, como viene en `backend/.env.example` (`DB_HOST=localhost`, `DB_PORT=5433`).

No se pueden usar las dos opciones a la vez, porque las dos usan los puertos 4000 y 5173. Para pasar de la A a la B: `docker compose stop backend frontend`.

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

Colores corporativos de NetPlus, según el Manual de Marca 2026:

| Color | Código |
|---|---|
| Azul | `#233A84` |
| Verde | `#73B542` |
| Amarillo | `#FDEA18` |

## Integrantes

- Bryan MIchael Villa Camacho

---

**NETPLUS** · 
