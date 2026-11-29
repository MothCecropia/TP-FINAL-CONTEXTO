# Servidor estático utilizando Node.js

A continuación vamos a desarrollar y servidor muy simple con Node.js que devuelve páginas estáticas. La estrucutra del proyecto la creamos manualmente en una carpeta llamada `servidor-estático` que contien dos archivos, una página HTML y un script en JavaScript. Ambos archivos se llaman `index.html` e `index.js` por convención.

La estructura del proyecto en vscode debe quedar así (no anidar carpetas, servidor-estático es la carpeta del proyecto):

```tty
servidor-estático/
  index.html
  index.js
```

## Servidor Mudo

Primero vamos a implementar en el archiov `index.js` la lógica mínima para crear un servidor. Como la programación necesaria para interactuar con los sockets y el protocolo de red es relativamente compleja, porque requiere de funcionalidades de más bajo nivel para interactuar con el sistema operativo, vamos a utilizar un módulo integrado de Node.js que implementa por nosotros/as toda la lógica necesaria para crear las conexiones.

El módulo que vamos a utilizar se llama `'http'`. Este módulo contiene objetos y funciones necesarias para implementar clientes y servidores HTTP. Por convención lo vamos a importar en una constante en minúsculas con su mismo nombre:

```js
const http = require('http');
```

De este módulo vamos a utilizar la función `http.createServer`. Esta función retorna un objeto que crea un servidor HTTP, representado por el objeto `http.Server`, listo para usar.

La función `createServer` recibe una función de respuesta (callback) como primer argumento que, a su vez, recibe dos agrumentos `req` y `res`. Se denimina función de respuesta porque es llama automáticamente cada vez que el servidor recibe una petición e implementa la lógica de respuesta. La estructura es la siguiente:

```js
const server = http.createServer((req, res) => { });
```

Guardamos el objeto `http.Server` en la constante `server` que creamos para tal fin. Este objeto lo guardamos en una constante porque debe ser único y va a estar presente hasta el final de la ejecución del programa. A su vez, le pasamos la función flecha `(req, res) => { }` como argumento a la función `createServer`. Para que nuestro servidor pueda recibir y responder a peticiones HTTP debemos implementar la lógica necesaria dentro de la función flecha utilizando los parámetros `req` y `res`.

El parámetro `req` recibe como argumento un objeto `http.IncomingMessage` que representa la petición HTTP. El parámetro `res` es un objeto `http.ServerResponse` que representa la respuesta que se le va a dar a la petición.

Para completar el ciclo de vida del programa nos falta definir un puerto de escucha en el sistema operativo e iniciar el servidor. Esto los vamos a hacer con solo dos líneas de código más:

```js
const port = 3000;
server.listen(port);
```

El método `listen` del objeto `server` recibe un número de puerto y comienza un ciclo infinito. Cada vez que llegue una petición HTTP va a llamar a nuestra función de respuesta.

Pero primero vamos a completar el ciclo de vida del programa servidor para ver que todo esté funcionando. Para esto vamos completar la función de respuesta usando el objeto `req` para hacer un log de la URL que se pidió desde el navegador en la consola y respondiendo con una página vacía.

```js
const server = http.createServer((req, res) => {
    // Utilizamos la propiedad `url` para acceder a la URL de la petición.
    console.log('URL peticionada:', req.url);
    // Indicamos que finalizamos la respuesta con una página vacía (valor por defecto).
    res.end();
});
```

Probamos el programa para ver que funcione, en la consola ejecutamos nuestro script con el comando `node`:

```tty
node index.js
```

Y en el navegador peticionamos la URL del host local en el puerto de nuestro servidor: `http://localhost:3000/`.

Probar:
- Ver qué se imprime en la terminal cuando se carga la pagina por primera vez
- Escribir distintas URL a partir de la `/` raíz. Por ejemplo:
    - `http://localhost:3000/pagina.html`
    - `http://localhost:3000/endpoint/`
    - ...otras.

Preguntas:

- ¿Qué pasa si no utilizamos `end` en la respuesta?
- ¿Qué acciones suceden del lado del cliente (navegador) o del servidor (consola)?
- ¿Cómo hacemos para finalizar el programa?

## Página HTML Estática

El archivo `index.html` contiene una página HTML básica que podemos crear en `vscode` escribiendo `html:5` y tocando enter en el editor. Le agregamos el título y algo de contenído mínimo en `body` para poder visualizarla:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Página Estática</title>
</head>
<body>
    <h1>Página Estática</h1>
    <p>Texto de la página estática.</p>
</body>
</html>
```

## Servir el página HTML Estática

Para completar el programa vamos a hacer que nuestro servidor responda a cualquier petición HTTP con el contenido del archivo `index.html`. Para poder enviar el archivo tenemos que leerlo del disco rígido y para eso necesitamos el módulo llamado `'fs'` (por file system). Debajo de la importación del módulo `http` agregamos este nuevo módulo:

```js
const http = require('http');
const fs = require('fs');  // Agregamos el módulo en la secciónd e importaciones.
```

Este módulo nos proporciona la función `fs.createReadStream` que nos permite hacer _streaming_ del conotenido de un archivo como respuesta a una petición HTTP. Esta función devuelve un objeto `fs.ReadStream` del cuál usamos su propiedad `pipe()` que está específicamente diseñada para este tipo de respuestas.

Para probar, reemplazamos el contenido de nuestra función de respuesta previa con el siguiente código:

```js
const server = http.createServer((req, res) => {  // request y response.
    const read = fs.createReadStream('./index.html');  // Devuelve un objeto fs.ReadStream
    read.pipe(res);  // El método pipe de fs.ReadStream envía los datos al cliente a medida que se leen del disco y termina la respuesta.
});
```

Como no nos interesa analizar los datos de la petición `req` vamos a dejar el objeto sin usar. No pasa nada si no se usa la información de la petición.

El ejemplo completo debe quedar de la siguiente manera:

```js
const http = require('http');
const fs = require('fs');

const server = http.createServer((req, res) => {
    const read = fs.createReadStream('./index.html');
    read.pipe(res);
});

const port = 3000;
server.listen(port);
```

Probar en el navegador actualizando la página `http://localhost:3000/` y ver que esta se cargue correctamente.

Preguntas:

- Visualizar el contenido HTML desde el inspector del navegador ¿Es correcta?
- ¿Que sucede en la consola? (se puede agregar un log que indique que el servidor está corriendo).
- ¿Cómo hacemos para finalizar el programa?


## Servidor dinámicos utilizando Node.js

[EJEMPLO COMPLETO EN CARPETA, FALTA COMPLETAR TEXTO]


## Enlaces

https://nodejs.org/api/synopsis.html

https://www.digitalocean.com/community/tutorials/how-to-create-a-web-server-in-node-js-with-the-http-module
