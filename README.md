# Portafolio interactivo

Portafolio personal de Wilfredo Alexis Mariano, construido con React 19 y Vite 8. La interfaz combina una estética Blueprint industrial con una terminal interactiva y se adapta a escritorio y móvil. La navegación es local y se controla con el estado de React; no usa un router.

## Modos de visualización

- **Welcome:** saludo en terminal y paneles de perfil, stack, proyectos y contacto.
- **Interactive:** lista seleccionable y ficha de detalle para perfil, tecnologías, proyectos, contacto y ayuda. Los comandos y selecciones llevan la ficha a la vista con scroll.
- **CLI:** terminal con historial, entrada de comandos y accesos rápidos generados desde la misma lista de comandos.

En pantallas pequeñas las columnas se apilan. Los indicadores F1–F5 son etiquetas visuales de navegación; las teclas de función del navegador no se interceptan. La tipografía Share Tech Mono se carga desde un archivo local y las animaciones respetan `prefers-reduced-motion`. Los sonidos de navegación se activan después de la interacción del usuario.

## Comandos

La lista disponible se define en `src/data/command.js` y alimenta tanto `help` como los accesos del CLI. Actualmente hay 12 comandos y no hay alias:

| Comando | Uso |
| --- | --- |
| `help` | Muestra los comandos disponibles. |
| `about` | Muestra el perfil y el enfoque de ingeniería. |
| `skills` | Muestra el stack y las competencias. |
| `projects` | Lista los proyectos. |
| `projects --open <slug>` | En Interactive abre un proyecto existente; los slugs disponibles están en `src/data/portfolioContent.js`. |
| `download-cv` | Solicita una opción: `1` inglés, `2` español, `3` ambos; `cancelar` aborta. |
| `contact` | Muestra el estado de contacto y enlaces sociales clicables. |
| `escribeme` | Inicia el formulario de contacto en CLI o abre su vista en Interactive. |
| `cancelar` | Aborta el formulario o selector activo; fuera de un flujo informa que no hay ninguno. |
| `clear` | Reinicia el historial del CLI y vuelve a mostrar los comandos; en Interactive abre la ayuda. |
| `exit` | Vuelve al modo Welcome. |
| `rm -rf` | Simulación visual de destrucción y reinicio del portafolio, con un efecto de glitch temporal. No ejecuta operaciones ni modifica archivos. |
| `credits` | Muestra las tecnologías y notas de arquitectura. |

El flujo `escribeme` solicita nombre, correo, asunto y mensaje; valida el correo y permite enviar con `enviar` o abortar con `cancelar`. En caso de fallo se puede reintentar con `reintentar`.

Los botones del dock y la ayuda usan la lista de comandos existente. No se añaden comandos mediante parámetros; `projects --open` solo acepta slugs presentes en los datos.

## Datos y estructura

- `src/App.jsx`: cabecera, selector de modo y panel de Welcome.
- `src/components/Terminal/Terminal.jsx`: navegación, comandos y flujos de CV y contacto.
- `src/components/Terminal/TerminalHistory.jsx`: historial y escritura de la salida.
- `src/data/portfolioContent.js`: perfil, habilidades, proyectos y textos de contacto.
- `src/data/command.js`: comandos y descripciones.
- `src/data/socialLinks.js`: enlaces sociales.
- `src/data/terminalLines.js`: secuencia de inicio.
- `src/components/styles/variables.css` y `terminal.css`: tokens Blueprint y estilos responsive.

El contenido del portafolio incluye dos proyectos: `courier-logistics-api` y `motor-conciliacion-pagos`.

## Requisitos y desarrollo local

Se requiere Node.js y npm.

```sh
git clone https://github.com/WilfredoAM22/portafolio-terminal.git
cd portafolio-terminal
npm install
npm run dev
```

Otros comandos útiles:

```sh
npm run build       # Compilación de producción
npm run preview     # Previsualizar la compilación
npm run lint        # Oxlint
npm run test:unit   # Vitest
npm run test:ui     # Playwright en modo UI
```

## Servicio de contacto

El formulario envía un `POST` con `name`, `email`, `subject` y `message` a `VITE_CONTACT_API_URL`. Copia `.env.example` a `.env.local` y configura la URL:

```env
VITE_CONTACT_API_URL=https://tu-dominio.example/api/contact
```

El endpoint debe aceptar JSON y responder con un estado HTTP exitoso (`2xx`). Las credenciales del proveedor de correo deben permanecer en el backend, nunca en el frontend. Si no se configura la URL o el servicio falla, la interfaz muestra el error y permite reintentar.

El backend es un proyecto independiente: [portfolio-api](https://github.com/WilfredoAM22/portfolio-api).

## Recursos pendientes

Los PDF no están incluidos en este repositorio. Para habilitar las descargas, coloca estos archivos en `public/documents/`:

- `Wilfredo_Alexis_Mariano_CV_EN.pdf`
- `Wilfredo_Alexis_Mariano_CV_ES.pdf`
