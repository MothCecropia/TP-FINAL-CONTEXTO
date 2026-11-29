# Trabajo práctico 2 horas...

Como trabajo práctico vamos a armar la estructura de proyecto que vamos a utilizar como sitio estático. Esto luego lo vamos a cambiar, la idea es que se familiaricen con la estructura.

## Enrutadores para index y user en la carpeta `routes`

En `routes/index.js` vamos a crear las rutas con sus métodos HTTP: `'/'` (GET), `'/about'` (GET), `'/signup'` (GET y POST), `'/login'` (GET y POST) y `'logout` (GET).

En `routes/user.js` vamos a crear la ruta `'/'` (que es `'/user'` desde el navegador) y `/profile` (que es `'/user/profile'` desde el navegador), ambas solo con GET.

Vamos a comprobar que todas la rutas anden desde el navegador enviando un mensaje con `res.send()`.

## views

La carpeta `views` va a contener los archivos HTML que hay que enviar en cada ruta. En esta carpeta vamos a crear un archivo para cada ruta que definimos en el paso anterior. Las rutas `'/login'` y `'/signup'` tienen que tener un formulario acorde a lo que hacen. No hay que usar estilos ni hacer nada complicado, solo la funcionalidad básica. Usar los métodos `res.sendFile` y  `res.redirect`.

> Nota: Más adelante vamos a reeplazar estos archivos por plantillas para generar las páginas dinámicamente.

## database

La carpeta `database` va a quedar vacía por el momento.
