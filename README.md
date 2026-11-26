# Nexo Tech — Foro local

El foro funciona con archivos HTML, CSS, JavaScript y JSON. No utiliza PHP, servidor, base de datos, paquetes ni servicios externos.

## Abrir el foro

1. Abre `index.html` directamente en una versión reciente de Chrome o Microsoft Edge.
2. La primera vez, pulsa **Seleccionar carpeta** y elige la carpeta del proyecto (o su subcarpeta `data`). Acepta el permiso de lectura y escritura.
3. Usa el foro. Las cuentas y publicaciones se guardan en `data/users.json` y `data/posts.json`; las categorías iniciales están en `data/categories.json`.

El permiso del navegador permite que el sitio escriba los JSON directamente. La sesión permanece mientras navegas dentro del foro; al volver a abrir el HTML, selecciona de nuevo la carpeta si el navegador lo pide. Los archivos también se crean si faltan. Para esta demo académica, `users.json` guarda cada contraseña en el campo `password`.

Desde una publicación puedes abrir el perfil de su autor. El enlace **Mi perfil** aparece al iniciar sesión. Los comentarios se pueden publicar con o sin sesión; ambos tipos quedan guardados dentro de la publicación correspondiente en `data/posts.json`.

El perfil permite cambiar nombre, correo y biografía. **¿Olvidaste tu contraseña?** permite restablecerla localmente usando el correo registrado y guardando la nueva contraseña en `users.json`; como no hay conexión externa, no se envían correos.

Para otra computadora, copia la carpeta del proyecto con sus archivos JSON y vuelve a seleccionar esa carpeta en el navegador.
