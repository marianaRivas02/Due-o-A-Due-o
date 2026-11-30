# Dueño a Dueño

Plataforma para comprar, vender o arrendar inmuebles en Manizales y Caldas **directamente con el dueño, sin intermediarios ni comisión**.
Proyecto final de Técnicas de Programación Frontend, hecho en **Angular 21**.

## Integrantes

| Nombre | Usuario de GitHub |
|---|---|
| Mariana Rivas Clavijo | marianaRivas02 |
| Alejandro Giraldo Pareja | alejandro132005 |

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