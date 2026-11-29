# Dueño a Dueño

Plataforma para comprar, vender o arrendar inmuebles en Manizales y Caldas **directamente con el dueño, sin intermediarios ni comisión**.
Proyecto final de Técnicas de Programación Frontend, hecho en **Angular 22**.

## Integrantes

| Nombre | Usuario de GitHub |
|---|---|
| Mariana Rivas Clavijo | _(completar)_ |
| _(completar)_ | _(completar)_ |
| _(completar)_ | _(completar)_ |

## Cómo ejecutarlo

Necesitas Node.js (versión LTS) y Angular CLI (`npm install -g @angular/cli`).

```bash
npm install      # descarga las librerías (solo la primera vez)
ng serve -o      # abre la página en http://localhost:4200
ng build         # genera la versión de producción en dist/
```

**Para probar todo:** crea una cuenta en `/registro`, inicia sesión en `/login` y entra a Publicar o Mi Cuenta.
Para la geolocalización, el navegador pide permiso: acéptalo para ver las propiedades ordenadas por cercanía, o recházalo para ver el mensaje de error.

## Mockup

- Mockup original: [`docs/mockup.png`](docs/mockup.png)
- Mapa del sitio: [`docs/mapa-visual.png`](docs/mapa-visual.png)
- Resultado en escritorio: [`docs/captura-inicio.png`](docs/captura-inicio.png)
- Resultado en celular y tableta: [`docs/captura-movil.png`](docs/captura-movil.png)

## Requisitos implementados

| # | Requisito | Dónde está |
|---|---|---|
| 1 | **Menús con rutas propias** (Inicio, Buscar, Publicar, Mi Cuenta, Informativo, Soporte) | `src/app/app.routes.ts`, un componente por página en `src/app/paginas/` |
| 2 | **Navbar y footer reutilizables** | `componentes/navbar/`, `componentes/footer/`, se usan una sola vez en `app.html` |
| 3 | **Enlace activo resaltado** | `routerLinkActive="activo"` en `navbar.html` (se pone naranja) |
| 4 | **Ruta 404** | `path: '**'` en `app.routes.ts` → `paginas/no-encontrada/` |
| 5 | **Formulario de registro** (Reactive Forms, como el Laboratorio guiado de formularios): nombre 3–40 letras, correo con formato, teléfono de 10 dígitos (`pattern`), edad 18–99, contraseña segura, confirmar contraseña, términos. Mensaje por cada regla, borde rojo/verde/amarillo, botón deshabilitado si es inválido, guarda el usuario | `paginas/registro/`. Validadores en `validadores/`: `clave-segura.ts` (propio), `coinciden.ts` (entre campos), `correo-disponible.ts` (asíncrono). Guarda con `servicios/auth.ts` en localStorage |
| 6 | **Formulario de login**: valida contra usuarios registrados, muestra error, mantiene la sesión, cierra sesión | `paginas/login/`, `servicios/auth.ts` (`iniciarSesion`, `cerrarSesion`) |
| 7 | **Guard** que protege rutas | `guards/auth-guard.ts`, aplicado a `/publicar` y `/mi-cuenta` |
| 8 | **Cookies** (guardar, leer y eliminar) con banner de aceptación y desde un servicio | `servicios/cookies.ts`, banner en `componentes/banner-cookies/`. Usos reales: filtro favorito (`dad_filtro`), recordar correo en el login (`dad_recordar`) y consentimiento (`dad_consentimiento`). Se ven y se borran en **Mi Cuenta** |
| 9 | **Geolocalización** desde un servicio, con mapa, dato útil y manejo de errores | `servicios/geolocalizacion.ts`, se usa en `paginas/buscar/`: ordena por distancia, dice cuál es la propiedad más cercana y muestra el mapa (`componentes/mapa/`). Maneja permiso negado (error 1), sin señal (2) y tiempo agotado (3) |
| 10 | **Drag and drop** útil, con retroalimentación visual y que funciona en el celular | `paginas/publicar/`: arrastrar fotos a la zona (API nativa: `dragover`, `dragleave`, `drop`) y ordenarlas arrastrando (Angular CDK, funciona con el dedo). Alternativas: botón "Elegir fotos" y flechas ◀ ▶. Las fotos se reducen (`utilidades/comprimir-imagen.ts`) y se guardan con la publicación, así se ven en la tarjeta y en la galería del detalle |
| 11 | **Responsive** (360 px, 768 px y 1280 px) con menú hamburguesa | `navbar.css` (hamburguesa desde 1100 px), `@media` en cada página, sin scroll horizontal |

## Buenas prácticas aplicadas

1. **Servicios para la lógica**: los componentes no guardan datos ni hablan con el navegador directamente; eso lo hacen `Propiedades`, `Auth`, `Cookies` y `Geolocalizacion`.
2. **Interfaces y tipado TypeScript, sin `any`**: `modelos/propiedad.ts`, `modelos/usuario.ts`, `modelos/ubicacion.ts`.
3. **Componentes pequeños y reutilizables**: `tarjeta-propiedad` (en Inicio, Buscar y Mi Cuenta), `filtros` (Inicio y Buscar), `mapa`, `icono`.
4. **Lazy loading**: todas las páginas menos Inicio usan `loadComponent`, así se descargan solo cuando se visitan.
5. **Estilos sin duplicar**: colores, espacios y bordes en variables CSS dentro de `src/styles.css`.
6. **HTML semántico y accesible**: `header`, `nav`, `main`, `section`, `article`, `aside`, `footer`; cada campo con `label`; errores enlazados con `aria-describedby`; `aria-expanded` en el menú; enlace "Saltar al contenido".
7. **Seguridad básica**: la contraseña se guarda cifrada (SHA-256 con la Web Crypto API), nunca en texto plano.
8. **Sin código muerto ni `console.log`**.

## Estructura

```
src/app/
├── componentes/     navbar, footer, tarjeta-propiedad, filtros, mapa, icono, banner-cookies
├── paginas/         inicio, buscar, detalle-propiedad, publicar, mi-cuenta, informativo,
│                    soporte, login, registro, no-encontrada
├── servicios/       propiedades, auth, cookies, geolocalizacion
├── guards/          auth-guard
├── modelos/         interfaces y tipos
├── pipes/           precio-pipe (muestra $2.400.000/mes)
├── utilidades/      comprimir-imagen (reduce las fotos para poder guardarlas)
├── validadores/     clave-segura, coinciden, correo-disponible
├── app.routes.ts    rutas
└── app.config.ts    router con withComponentInputBinding y scroll arriba al cambiar de página
```

## Guía rápida para la sustentación

**¿Cómo funciona el registro?** Igual que en el Laboratorio guiado de formularios. El formulario vive en `registro.ts` con `FormBuilder`; cada campo es `[valorInicial, reglas]`. El método `invalido(campo)` devuelve true si el campo tiene error **y** ya fue tocado, y el HTML muestra un mensaje por cada regla con `@if / @else if`. Los colores del borde salen solos de las clases que pone Angular (`ng-invalid`, `ng-valid`, `ng-touched`, `ng-pending`) en `src/styles.css`.
Hay cuatro tipos de reglas:
- **Incluidas en Angular**: `required`, `minLength`, `email`, `pattern`, `min`, `max`, `requiredTrue`.
- **Propia**: `claveSegura()` revisa mayúscula y número.
- **Entre campos**: `coinciden('clave', 'confirmar')` va en el segundo argumento de `fb.group` y su error queda en `form.errors`. Por eso el campo Confirmar se pinta con `[class.no-coincide]`.
- **Asíncrona**: `correoDisponible()` espera 0,8 s (como un servidor) y revisa si el correo ya está registrado. Mientras tanto el campo está `pending` y dice "Verificando correo…".

Diferencia con el laboratorio: allá el botón siempre está activo, pero **la rúbrica pide el botón deshabilitado si el formulario es inválido**, por eso aquí se usa `[disabled]="form.invalid || form.pending"`.

**¿Cómo funciona el guard?** `authGuard` pregunta a `Auth` si hay sesión. Si no hay, devuelve una redirección a `/login?volver=/mi-cuenta`; después del login, la app lo devuelve a la página que quería.

**¿Cómo se guarda, lee y borra una cookie?** En `servicios/cookies.ts`: `guardar()` escribe `document.cookie` con `max-age`; `leer()` separa el texto de `document.cookie` por `; `; `eliminar()` vuelve a escribir la cookie con `max-age=0`.

**¿Cómo funciona la geolocalización?** `Geolocalizacion.obtenerUbicacion()` convierte `navigator.geolocation.getCurrentPosition` en una promesa. Buscar calcula la distancia a cada propiedad con la fórmula de Haversine (`distanciaKm()`) y las ordena.

**¿Dónde se usa el ciclo de vida?** `Login.ngOnInit()` llena el correo cuando vienes de registrarte.

**¿Cómo se guardan las fotos?** localStorage solo guarda texto y tiene poco espacio (unos 5 MB). Por eso `comprimirImagen()` dibuja cada foto en un `<canvas>` más pequeño (máximo 800 px de ancho) y la convierte en texto con `toDataURL('image/jpeg', 0.7)`. Una foto de 500 KB queda en unos 60 KB. Si aun así no cabe, la página muestra un mensaje en vez de dañarse.

**Cambios en vivo que pueden pedir:**

- *Agregar una validación*: en el `fb.group` del formulario, agrega el validador (por ejemplo `Validators.maxLength(30)`) y un mensaje nuevo en el HTML dentro del `@if (hayError(...))`.
- *Agregar un campo*: agrégalo al `fb.group`, crea el `label` + `input` con `formControlName` y, si se debe guardar, agrégalo a la interfaz en `modelos/`.
- *Agregar una cookie*: agrega el nombre en `COOKIES` (`servicios/cookies.ts`) y llama `cookies.guardar(nombre, valor, dias)`.
- *Cambiar la geolocalización*: las opciones (`enableHighAccuracy`, `timeout`, `maximumAge`) están al inicio de `servicios/geolocalizacion.ts`.
