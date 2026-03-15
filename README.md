# moca-notion

App de escritorio para Notion en Linux, construida con Electron.
Incluye ajustes que evitan los problemas comunes: sandbox SUID, cache corrupta,
user-agent, iconos en Debian y fallas de GPU.

**Autor:** Davincho Moca — [moca.gt](https://moca.gt)

## Requisitos

- Node.js + npm
- Ubuntu/Debian

## Estructura

- `src/main.js` - proceso principal de Electron
- `src/preload.js` - preload seguro (vacío por defecto)
- `build/icon.png` - icono principal (512x512 mínimo)
- `build/icons/512x512.png` - icono explícito para Debian

## Pasos para crear una nueva app (otra URL)

1. Cambia el nombre del paquete y appId en `package.json`:
   - `name`
   - `build.appId`
   - `build.productName`

2. Cambia la URL objetivo en `src/main.js`:

```js
const TARGET_URL = 'https://www.notion.so/';
```

3. Ajusta el User-Agent si el sitio exige Chrome/Safari:

```js
win.webContents.setUserAgent(
  'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
);
```

4. Pon tu icono:

- `build/icon.png` (512x512 o 1024x1024)
- Copia también a `build/icons/512x512.png`

5. Agrega metadata requerida por `.deb` en `package.json`:

- `description`
- `author` con email
- `homepage`
- `build.linux.maintainer`

## Comandos

```bash
npm install
npm run start
npm run dist
```

El `.deb` sale en `dist/`.

## Solución de problemas (checklist)

### 1) Error SUID sandbox (setuid_sandbox_host.cc)

Causa: `chrome-sandbox` sin permisos o `node_modules` con dueño root.

Solución:

```bash
sudo chown -R $USER:$USER /ruta/al/proyecto
sudo chown root:root /ruta/al/proyecto/node_modules/electron/dist/chrome-sandbox
sudo chmod 4755 /ruta/al/proyecto/node_modules/electron/dist/chrome-sandbox
```

### 2) `.deb` no reemplaza versión

Sube la versión en `package.json` (ej. 1.0.1), luego:

```bash
npm run dist
sudo apt-get install ./dist/tu-app_1.0.1_amd64.deb
```

### 3) El icono sale como engranaje

- Asegúrate de tener `build/icons/512x512.png`.
- Reinstala el `.deb`.
- Limpia cache de iconos:

```bash
rm -rf ~/.cache/icons
```

### 4) QR no carga / errores de LevelDB

Causa: perfil corrupto o lock de IndexedDB.

Solución:

```bash
pkill -f tu-app
rm -rf ~/.config/tu-app
```

### 5) Pantalla en blanco / errores GL

Solución rápida:

```bash
npm run start -- --disable-gpu
```

Para dejarlo fijo en `src/main.js`:

```js
app.commandLine.appendSwitch('disable-gpu');
```

## Notas

- Evita correr `npm run dist` con `sudo` para no romper permisos del cache.
- Si necesitas depurar, puedes usar un perfil temporal:

```bash
ELECTRON_ENABLE_LOGGING=1 electron . --user-data-dir=/tmp/app-clean
```
