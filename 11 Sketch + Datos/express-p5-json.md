# Express y p5.js

Para la página de la obra vamos a crear un nuevo enrutador en el archivo `/routes/obra.js`. Esto es para simplificar las cosas y modularizar los problemas. Dentro de este archivo podemos crear todas las funciones que sean necesarias para procesar los datos de las tablas, archivos del lado del servidor y otras cosas antes de crear la página que contiene el sketch.

Nota: El código que se agrega con esta guía está en los archivos `/database/db.js`, `/routes/obra.js`, `/views/obra.ejs` y `/public/p5/sketch/sketch.js`. Pero no dejar de leer la guía.

**Importante:** La ruta `/obra` en el servidor va a ser pública, esto quiere decir que no va a ser necesario que hayan usuarios logueados para acceder a la información de la base de datos. Lo que vamos a hacer es enviar todas las entradas de la tabla user_images con los campos `username` y `filehash` (que es el nombre del archivo de las imágenes subidas).


## Configuración del proyecto

Como vamos a usar la base de datos para obtener los datos subidos por lxs usuarixs también importamos el módulo `db`.

```javascript
// Contenido inicial de /routes/obra.js
const express = require('express');
const db = require('../database/db.js');

const router = express.Router();

router.get('/', (req, res, next) => {
    res.send('En esta página va la obra pública, no requiere registrarse');
});

module.exports = router;
```

Y la vamos a montar en la ruta obra en el archivo `app.js` como hicimos con `index.js` y `user.js`:

```javascript
// Agregamos el módulo con require abajo de los require de index y user.
const obraRouter = require('./routes/obra.js');

// ...

// Agregamos en router abajo de los routers de index y user.
app.use("/obra", obraRouter);
```

Con esto ya tenemos disponible la ruta `/obra` en el sitio web.


## Agregar la librería p5.js

Lo más conveniente va a ser bajar la librería p5.js completa y ponerla en una carpeta que se llame `p5` dentro de nuestro servidor.

Desde la página:

https://p5js.org/es/download/

bajamos la versión completa en el recuadro que dice "p5.js completo". Esto nos da un archivo `p5.zip` que al descomprimirlo crea la carpeta `p5` que tenemos que poner en nuestro proyecto _express_ dentro de la carpeta `plublic`.

```bash
/public/p5
/app.js
```

Esa carpeta la podemos guardar y servir estáticamente dentro de una carpeta llamada `public` que se crea en la raíz de nuestro proyecto. Para servir una carpeta como recursos estáticos (accesibles con la dirección desde cualquier navegador) utilizamos el middleware `express.static`. Es conveniente definir el punto de montaje con el mismo nombre que la carpeta porque, de lo contrario, todo el contenido de la carpeta `public` va a estar disponible como ruta desde la raíz del sitio web.

En la sección de configuración de `app.js` agregamos:

```js
// Recursos púbicos. Puede contener hojas de estilo,
// imágenes o sripts del lado del cliente para el sitio.
app.use('/public', express.static('public'));
```


Dentro de la carpeta `p5` podemos borrar el directorio `empty-example` y crear un directorio que se llame `obra` para poner todos los archivos de nuestro sketch así tenemos todo los relacionado con Processing dentro de la misma carpeta y accesible desde cualquier página.

Para hacer el ejemplo simple voy a poner el sketch en las siguiente ruta con respecto a `app.js`:

```bash
/public/p5/obra/sketch.js
/app.js
```


## Plantilla para la obra

Luego creamos una plantillas en `/views/obra.ejs` que en `<head>` incluya las librerías de nuestra carpeta `p5` con el sketch y la organización que queramos. Un ejemplo simple:

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <script type="text/javascript" src="/public/p5/p5.min.js"></script>
    <script type="text/javascript" src="/public/p5/addons/p5.sound.min.js"></script>
    <script type="text/javascript" src="/public/p5/obra/sketch.js"></script>
    <title><%= locals.pageTitle || "Completar Title" %></title>
</head>
<body>
    <h1>Mi sketch</h1>
    <!--
    Dentro de esta etiqueta, a la que nos vamos a referir mediante el
    nombre que le asignamos a id, vamos a posicionar nuestro sketch.
    -->
    <div id='contenedor-canvas-p5'></div>
<%- include('partials/foot') %>
```

Por último reemplazamos `send` por `render` en `/routes/obra.js` que definimos arriba:

```javascript
router.get('/', (req, res, next) => {
    res.render('obra');
});
```

> Nota: Ojo, en el ejemplo de arriba no estoy incluyendo el archivo `head.ejs` que contiene la parte de arriba de la página web hasta la apertura de body. Cada plantilla incluida en otra contiene una parte de la página web, head.ejs contiene ya la sección head y la apertura de body. Se puede crear otro archivo `headobra.ejs` para que contenga esta parte hasta la apertura de body con los estilos o se pueden volver a poner acá, esto depende de cómo decidan dividir las partes.

> Nota: Incluso si quisiéramos pasar más _scripts_ en de la carpeta `/public/p5/obra` se pueden generar las etiquetas `<script type="text/javascript" src="/p5/obra/miOtroArchivo.js"></script>` desde el servidor y agregarlo a la página dinámicamente con `<%- scriptOtro %>`. Esto ya depende de si quieren hacer distintas plantillas con distinto contenido, es más complicado.


# Enviar datos al sketch

Los datos al sketch los vamos a enviar en formato JSON. Para eso vamos a usar el método `res.send` al que le vamos a pasar los objetos JavaScript que nos va a devolver la base de datos. Luego, desde el sketch vamos a utilizar la función `loadJSON` de _p5.js_ dentro de `preload` para cargar esos datos desde una _endpoint_ del servidor.

Primero, para obtener todas las entradas de la la tabla de imágenes, sin que haya ningún usuario logueado, tenemos que crear una función en `/database/db.js`:

```javascript
/**
 * Retorna un array con los datos de las
 * imágenes y los/as usuarios/as a los que corresponden.
 * Son todas las entradas de la tabla de imágenes.
 *
 * @returns array
 */
exports.getSketchData = () => {
    let stmt = db.prepare('SELECT * FROM user_images');
    return stmt.all();
}
```

Luego creamos una ruta `/data` con el método `get` en `/routes/obra.js` donde consultamos la tabla de imágenes y obtenemos las entradas de la base de datos:

```javascript
router.get('/data', (req, res, next) => {
    const data = db.getSketchData();
    console.log('*** Sketch DATA:', data);  // Log para comprobar que el formato esté correcto.
    res.send(data);
});
```

> Nota: Como es el router de `/obra`, la ruta para consultar los datos va a ser `/obra/data`.

Por último, en el sketch `/public/p5/obra/sketch.js` utilizamos la función `loadJSON`:

```javascript
let jsonData;

function preload() {
    jsonData = loadJSON('obra/data');  // Utilizamos la función loadJSON con la ruta '/obra/data' en el servidor.
}

function setup() {
  const lienzo = createCanvas(600, 400);  // Guardamos el objeto del canvas para modificarlo.
  lienzo.parent('contenedor-canvas');  // Especificamos que el canvas va dentro del elemento `contenedor-canvas` de la plantilla.
  print(jsonData);  // PROBLEMA, ATENCIÓN: El tipo de dato es un objeto con tantos índices como entradas en la base de datos, 0, 1, 2, ...
}

function draw() {
  background(220);
}
```

El objeto que definimos con `let jsonData;` va a contener lo que hayamos enviado desde el servidor. Es importante tener en cuenta que el objeto en el sketch va a depender de la estructura de datos que devuelva la función `getSketchData` que consulta la base de datos.

En este caso lo que devuelve `getSketchData` es un array con objetos, que representan entradas en la tabla `user_images` que contienen todos los campos que definamos en ella, en este caso `username` y `filehash`. Para poder comprobar esto los usuario tienen que haber subido imágenes.

```javascript
// Notar que son corchetes, es un array.
[
  {
    username: 'a',
    filehash: '105e81ee5ccf39bc5e7049100',
    filename: 'sesión.png',
    filedesc: 'Esto es una sesión'
  },
  {
    username: 'b',
    filehash: 'e54142e9bc35c75d8087bd400',
    filename: 'sesión.png',
    filedesc: 'Otra descripción...'
  }
]
```

Pero cuando lo enviamos al sketch este recibe un objeto con índices como propiedades:

```javascript
// Notar que son llaves, es un objeto.
{
  0: {
    username: 'a',
    filehash: '105e81ee5ccf39bc5e7049100',
    filename: 'sesión.png',
    filedesc: 'Esto es una sesión'
  },
  1: {
    username: 'b',
    filehash: 'e54142e9bc35c75d8087bd400',
    filename: 'sesión.png',
    filedesc: 'Otra descripción...'
  }
}
```

Esto se debe a la implementación de `loadJSON` y pasa con todos los arrays que haya. Está en la documentación:

https://p5js.org/reference/#/p5/loadJSON

"Note that even if the JSON file contains an Array, an Object will be returned with index numbers as keys."

> Nota Importante: Siempre hay que saber qué estructura de datos estamos utilizando, arrays, objetos con propiedades, etc.

**Para evitar este problema** se recomienda procesar las cosas dentro de la función preload usando el _callback_ de `loadJSON`. Por ejemplo:

```javascript
function preload() {
  loadJSON("/obra/data", data => {
    for(let obj of data) {
      obj.img = loadImage(obj.filehash);  // Cargamos la imagen desde el servidor en preload porque son acciones async.
      jsonData.push(obj);  // Se guardan los objetos en un array.
    }
  });
}

// siguen setup y draw pero el array img ya va a estar listo con las imágenes.
```

El segundo argumento de `loadJSON` es una función que recibe el array de objetos como lo enviados desde el servidor, que es el valor que retornamos con la función de la base de datos. En el _callback_ de arriba hacemos un for sobre el array de objetos y cargamos una imagen con el nombre de archivo `filehash` de cada entrada de la tabla y la guardamos en el nuevo atributo `obj.img`. Luego guardamos el objeto con `push` en `jsondData` que ahora es un array. Cada entrada va a contener todos los datos enviados por el servidor más la imagen cargada y lista en el atributo `img`.

---

> Nota: Para convertir el objeto que devuelve `loadJSON` en un array común también se puede declarar una variable como array y hacer un `for in` en `setup` (no se puede hacer en `preload` porque es asincrónica y aún no retornó el contenido de la petición). Pero es mejor usar el callback de arriba dentro de `preload` para evitar problemas. Ejemplo:

```javascript
  // Opción: transformar el objeto jsonData
  // en la función setup, luego de haberlo
  // creado en la función preload.
  let data = [];
  for(let i in jsonData) {
    data.push(jsonData[i]);
  }
```
