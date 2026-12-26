# Uzenix Discord Presence

Extensión para Visual Studio Code que muestra en tu perfil de Discord en qué estás trabajando. No necesita configuración ni App ID.

## Qué muestra

| Situación | Texto | Imagen grande | Imagen pequeña |
|---|---|---|---|
| Con un archivo abierto | `carpeta / subcarpeta / archivo` | Icono del lenguaje | VS Code |
| Sin archivo abierto | `carpeta / subcarpeta` | Teclado | Luna amarilla |

También muestra el tiempo que llevas y, si tu proyecto tiene un remoto `origin`, el botón **View Repository**.

Tienen icono propio: Lua, JavaScript, TypeScript, React (`.jsx`), HTML, CSS, JSON y Python. Los archivos `.tsx` usan el de TypeScript y el resto uno genérico.

## Requisitos

- Visual Studio Code 1.75 o superior.
- La aplicación de escritorio de Discord abierta (la versión web no sirve).

## Instalación

1. Descarga `uzenix-discord-presence.vsix` desde la sección **Releases** de este repositorio.
2. En VS Code, abre **Extensiones** (`Ctrl+Shift+X`).
3. Pulsa `...` → **Instalar desde VSIX...** y elige el archivo.
4. Recarga VS Code.

En Discord, activa **Ajustes de usuario → Privacidad de la actividad → Compartir tu actividad**.

## Ajustes

| Ajuste | Por defecto | Para qué sirve |
|---|---|---|
| `uzenixPresence.repoButton` | `true` | Muestra u oculta el botón View Repository |

> **Privacidad:** los nombres de tus carpetas y archivos serán visibles en Discord. El botón enlaza a la URL de tu repositorio; desactívalo si no quieres compartirla.

## Problemas comunes

- **No aparece nada:** comprueba que Discord de escritorio está abierto y que compartes tu actividad.
- **Sale duplicado o con otro formato:** desactiva otras extensiones de Discord Presence.
- **No veo el botón:** Discord no te enseña tus propios botones; los demás sí los ven.
- **Tarda en actualizarse:** Discord limita la frecuencia de los cambios; espera unos segundos.

## Compilar desde el código

Necesitas Node.js.

```bash
npx @vscode/vsce package --allow-star-activation --allow-missing-repository --skip-license
```

## Créditos

Usa el ID de aplicación público y los iconos de [VSCord](https://github.com/LeonardSSH/vscord), y el icono de CSS de [discord-vscode](https://github.com/iCrawl/discord-vscode). Este proyecto no está afiliado a Discord ni a Microsoft."# uzenixDiscordPresence" 
