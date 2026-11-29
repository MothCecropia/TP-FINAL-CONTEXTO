# Subida de archivos

En esta sección vamos a ver los conceptos básicos necesarios para subir archivos mediante formularios. En la siguiente sección vamos a ver paso a paso cómo agregar el módulo y las rutas para subir los archivos a nuestro proyecto.

## Del lado del cliente

La subida de archivos la vamos a hacer mediante formularios que generan una petición HTTP POST. Los formularios pueden enviar al servidor datos en formato de texto (ASCII, UTF-8) o binarios (archivos de distintos tipos).

Por defecto los formularios envían texto, esto es, que el navegador codifica los datos que se van a enviar con el método POST como texto. El atributo HTML del elemento `<form>` que define la codificación es `enctype` y por defecto tienen el valor `"application/x-www-form-urlencoded"`.

```html
<form action="/upload" method="post" enctype="application/x-www-form-urlencoded">
    <input name="texto1" value="" />
    <input type="password" name="texto2" value="" />
    <input type="submit" name="enviar" value="Enviar" />
</form>
```

Para poder subir datos binarios debemos cambiarle la codificación del formulario al tipo `"multipart/form-data"` mediante el atributo `enctype`:

```html
<form action="/upload" method="post" enctype="multipart/form-data">
    <input type="file" name="userFiles" accept="image/png, image/jpeg" multiple required />
    <input type="submit" name="enviar" value="Enviar" />
</form>
```

El elemento `<input>` de tipo `"file"` genera el componente gráfico en la página web para que se pueda seleccionar un archivo desde el navegador y enviarlo al servidor cuando se toca el elemento `<input>` de tipo `"submit"`.

Ver la documentación del elemento `<input>` para archivos en: https://developer.mozilla.org/en-US/docs/Web/HTML/Element/input/file

> Nota: Cuando el formulario es del tipo tipo `"multipart/form-data"` el _middleware_ `express.urlencoded` no va a funcionar y los campos no van a estar disponibles en `req.body`. Por eso vamos a utilizar otra librería más completa para este tipo de formularios. Pero `express.urlencoded` lo seguimos utilizando para los otros formularios, no hay que borrarlo.


## Del lado del servidor

Del lado del servidor hay que definir un _endpoint_ para recibir los archivos enviados mediante el formulario, por ejemplo la ruta `"/user/upload"` de la URL de nuestro servidor. Igual que con las otras peticiones post, hay que implementar un método post para las peticiones en esa dirección. Para esto vamos a utilizar el enrutador que maneja las funciones de usuario en el archivo `/routes/user.js`:

```javascript
router.post('/upload', (req, res, next) => {
    // ...
});
```

> Nota: Como subir información al servidor es una acción que realizan les usuaries, las rutas de `/user` están protegidas por el _middleware_ que comprueba que haya una sesión abierta con los datos de esta.

> Nota: Como estamos en el `router` de usuario, que se monta en `"/user"`, la ruta del atributo `action` del formulario debe ser `"/user/upload"`.


## Procesar los datos del lado del servidor

Para procesar las peticiones que envían archivos fácilmente vamos a tener que instalar el paquete `formidable` que se encarga de decodificar el contenido.

```bash
npm i formidable
```

Luego en el archivo `/routes/user.js`, arriba de todo, importamos la función `formidable` del módulo `formidable`:

```javascript
const express = require('express');
const { formidable } = require('formidable');
```

Nota: Recordar que, en la línea de arriba, `const { formidable } = ...`, al definir la variable entre llaves estamos haciendo desestructuración, esto es para que importe la función que se llama de la misma manera que la variable y que existe en el módulo `formidable`.

> Nota: Para utilizar la funcionalidad de este paquete no es necesario instalarlo como _middleaware_ a nivel de aplicación, se utiliza directamente dentro de la función que definimos para el _endpoint_ que procesa la subida de archivos.

Luego en el método `post` de la ruta `/upload` creamos un objeto `IncomingForm`, que es lo que devuelve la función `formidable({})`, para poder procesar el archivo contenido en la petición con el método `parse` que recibe una función de respuesta con tres argumentos:

```javascript
router.post('/upload', (req, res, next) => {
    const form = formidable({});

    form.parse(req, (err, fields, files) => {
        if(err) {
            next(err);
            return
        }

        console.log('*** Valores de los campos de texto:', fields)
        console.log('*** Array de archivos enviados (si hay más de uno):', files);
        console.log('*** Archivo enviado por <input name="userFiles">', files.userFiles[0]);

        res.json({ fields, files });
    });
});
```

El primer argumento es el error `err`, por la convención _error primero_ de las promesas, luego `fields` es un objeto que contiene los valores no binarios enviados por el formulario y, por último, `files` que es un objeto que contiene el o los archivos subidos. Dentro del objeto `files`, el nombre del atributo que contiene los archivos va a ser el nombre que hayamos definido en el atributo `name` la etiqueta `<input>`. Por ejemplo, si en la plantilla pusimos `<input type="file" name="userFiles" id="datosID" multiple />`, el objeto `files` va a contener el atributo `userFiles` (`files.userFiles` en el ejemplo de arriba) que es un array con el o los archivos que hayamos subido.

Toda la información sobre el archivo subido, nombre original, tamaño, tipo MIME, última modificación y demás datos están en el o los objetos que representan los archivos en cada elemento del arreglo `files.file`. Los que más nos interesan son los siguientes atributos:

```javascript
let file = files.file[0];
file.lastModifiedDate  // La fecha de la última modificación.
file.filepath  // La ruta al archivo en la carpeta temporal del sistema operativo.
file.newFilename // Solo le nombre del archivo temporal.
file.originalFilename // El nombre con el cuál el archivo fue subido.
file.mimetype // El tipo de archivo.
}
```

> Nota: El nombre del archivo guardado en la carpeta del servidor es un hash que lo identifica (como las sumas md5). Por ejemplo:

```bash
/tmp/ff37a2d32c4a693f59e216c00
/tmp/ff37a2d32c4a693f59e216c01
...
```

Luego, en la base de datos, podemos guardar este hash o el nombre original junto con este hash o cualquier otra cosa útil que consideren relevante al subir el archivo.


## Guardar los archivos en una carpeta del servidor

Por defecto `formidable` guarda los archivos en la carpeta temporal del sistema operativo, en Linux es `/tmp`, que está fuera del directorio de nuestro servidor. Los archivos de esta carpeta están disponibles temporalmente y son borrados periódicamente por el sistema operativo, por eso hay que reubicarlos en una carpeta que esté dentro del alcance de nuestro servidor. Afortunadamente esto lo podemos hacer simplemente configurando el objeto `IncomingForm` que creamos con la función `formidable()` y el objeto que le pasamos con las opciones de configuración, en este caso la opción es `uploadDir`.

```javascript
    const form = formidable({
        uploadDir: 'uploads'
    });
```

De la misma manera que con otros _middleware_ de _express_ a nivel de aplicación, por defecto los directorios son relativos al directorio en el cual se ejecuta la aplicación. En nuestro caso siempre hacemos:

```bash
npm run dev
```

En el directorio de nuestro proyecto. Por eso el directorio `uploads` para guardar los archivos tiene que estar como carpeta dentro de nuestro proyecto al mismo nivel que el archivo `app.js`, por ejemplo:

```bash
uploads/
...
app.js
...
```

Es importante tener en cuenta que **si la carpeta no existe**, o se llama de otra manera, o usa mayúsculas y minúsculas de distinta manera, **los archivos no se van a guardar**, el servidor los va a descartar silenciosamente. El nombre de la carpeta tiene que coincidir exactamente con el que escribimos en la configuración.


## Tipos de archivos permitidos

Según que formulario y qué campos del formulario estemos usando podemos permitir que se puedan subir solo un conjunto de tipos de archivo determinados. Del lado del cliente nos podemos asegurar que solo se puedan seleccionar los archivos que sea de los tipos definidos en el atributo `accept` del elemento `<input>`, por ejemplo:

```html
<input type="file" accept="image/png, image/jpeg" />
```

Del lado del servidor debemos también comprobar que los tipos de archivo sean correctos con la opción de configuración `filter` que recibe una función que devuelve verdadero o falso según el tipo MIME del archivo sea correcto:

```javascript
    const form = formidable({
        uploadDir: 'uploads',
        filter: ({ mimetype }) => {
            const supportedTypes = new Set(['image/jpeg', 'image/png']);
            return mimetype && supportedTypes.has(mimetype);
        }
    });
```

De esta manera, la función de la opción `filter` solo va a dejar pasar los archivos que sean del tipo MIME que definimos en el conjunto `supportedTypes`. Esto es importante porque luego se generan errores si los archivos subidos no son del tipo adecuado.

> Nota: Siempre buscar y comprobar que los tipos MIME esté bien escritos.

Otra cosa. Para prevenir que se envíe el formulario sin archivos para subir, en el elemento `<input>` definimos el atributo `required`. Sin embargo, si quisieran usar campos de subida de archivos opcionales en un formulario, del lado del servidor tendríamos que configurar la opción `allowEmptyFiles` con el valor `true`, de lo contrario `formidable` va a tirar un error.


## Guardar los archivos en la base de datos

Las imágenes y los audios se guardan como archivo comunes y corrientes en la carpeta `/uploads` del servidor. Pero los nombres de archivos están codificados como un hash único, por eso necesitamos guardar en la base de datos qué nombre de archivo le pertenece a cada usuario.

Como un usuario/a puede tener una cantidad indeterminada de imágenes y otros tipos de archivos subidos, en vez de crear campos dentro de la tabla de usuarios lo que se hace es crear otra tabla relacionada. Dentro de esta otra tabla cada archivo va a ser una entrada en sí misma y cada usuario/a se va relacionar con las imágenes usando una llave compartida.

Para esto tenemos que modificar el archivo SQL que veníamos usando hasta ahora para agregarle esta otra tabla y habilitar esta característica de relaciones entre tablas que está diseñada para garantizar la integridad de los datos entre las tablas de una misma base de datos.

```sql
PRAGMA foreign_keys = ON;

CREATE TABLE IF NOT EXISTS users
(
    username varchar(255) PRIMARY KEY,
    email varchar(255) NOT NULL,
    hash varchar(255) NOT NULL
);

CREATE TABLE IF NOT EXISTS user_images
(
    username varchar(255) NOT NULL,
    filehash varchar(255) NOT NULL UNIQUE,
    FOREIGN KEY(username) REFERENCES users(username) ON DELETE CASCADE
);
```

El el código de arriba se definen dos tablas. La primera es la que veníamos usando pero ahora definimos el campo `username` como una llave primaria. Las llaves primarías son únicas dentro de la tabla y no pueden haber dos entradas de la tabla con el mismo valor en este campo. Es única y no puede ser nula.

Luego se crea otra tabla llamada `user_images`. Esta nueva tabla tiene dos campos `username` y `filehash`. El campo `filehash` es el nombre del archivo, que en este caso tiene que ser un valor único pero podría no serlo. El campo `username` es el campo que relaciona las dos tablas, en ambas tablas el valor de `username` va a estar relacionado de manera tal que cada usuario único va a tener solo una entrada en la tabla de usuario y pueda tener múltiples entradas en la tabla de imágenes.

La línea `FOREIGN KEY(username) REFERENCES users(username) ON DELETE CASCADE` es la definición de una llave foránea o externa, esto quiere decir que esa llave referencia a la llave de otra tabla. La tabla `users` a la que referencia esta llave foránea va a ser la table madre de esta tabla que pasa a ser la tabla hijo en esta relación. La llave madre es la llave `username` de la tabla `users` y la llave hijo en la tabla `user_images`.

Las llaves externas/foráneas son una manera de garantizar la integridad de los datos. Al estar definidas como relacionales, las operaciones que se hagan entre las distintas tablas van a ser revisadas por el gestor de base de datos.

Al definir el campo `username` de la tabla `user_images` como llave externa, la base de datos va a comprobar de que todas las entradas de esa tabla tengan tenga relación con una y solo una de las entradas de la tabla `users`, como `username` es una llave primaria en la tabla `users` solo puede haber una entrada que coincida. De esta manera se garantiza que cada entrada imagen de la tabla de imágenes le corresponda a un usuario único.

Otra cosa que provee esta relación entre tablas, también para garantizar la integridad y coherencia de los datos, es que las acciones que se realicen en alguna de las dos tablas pueden tener consecuencias en la otra. Ya vimos que no se puede crear una entrada para una imagen que no tenga un usuario único asociado, pero de la misma manera, no se puede borrar un usuario de la tabla madre si este tiene imágenes asociadas en la otra tabla. Esto es porque no pueden quedar entradas en la tabla `user_images` asociadas a una entrada inexistente en la tabla `users`.

Para esto le agregamos la acción `ON DELETE CASCADE` a la definición de la llave externa de la tabla `user_images`. Esto hace que si se borra un usuario de la tabla `users` todas las entradas de la tabla `user_images` que referencien a ese usuario van a ser también borradas para mantener la consistencia.

Estas tablas que vamos a usar solo muestran la relación uno a muchos, un usuario puede tener varias imágenes asociadas y nos aseguramos que si se borra un usuario se borren sus imágenes. Pero hay muchos más tipos de diseños de tablas y casos de consistencia, relaciones, restricciones y acciones entre tablas que no vamos a ver.

Por defecto, _SQLite_ no trae esta opción habilitada, por eso hay que activarla con el primer comando del archivo `PRAGMA foreign_keys = ON;`.

Ver: https://sqlite.org/foreignkeys.html


## Nuevas función de acceso a la base de datos

Como agregamos otra tabla vamos a tener que agregar más funciones que se encarguen de guardar los nuevos datos. Básicamente las operaciones son las mismas que con la tabla `users`, agregar una imagen, enumerar las imágenes, comprobar que una imagen exista y borrar una imagen.

Lo nuevo de estas funciones es que para acceder a la tabla de imágenes siempre vamos a necesitar un usuario asociado con la entrada que representa una imagen en la tabla. Dentro del servidor, el nombre de usuario lo vamos a obtener del la propiedad `user` de objeto `req.session`, y el nombre, como hash, de la imagen no lo va a dar la propiedad `newFilename` del objeto formulario `fromidable`.

Por ejemplo, para crear una entrada en la tabla de imágenes vamos a tener que obtener los siguientes datos de las peticiones:

```javascript
const username = req.session.user
const filehash = files.userFiles[0].newFilename
```

Por ejemplo, en la subida de archivo, dentro del _callback_ del método `parse` en la petición post de la ruta `/user/upload`:

```javascript
router.post('/upload', (req, res, next) => {
    // ... declaración y configuración de la función formidable({})
    form.parse(req, (err, fields, files) => {
        const username = req.session.user;
        for(let img of files.userFiles) {
            db.addUserImage(username, img.newFilename);
        }
        // ... redireccionamiento
    });
});
```

Para agregar una imagen a la tabla vamos a definir la función `addUserImage` a la cuál le vamos a pasar `username` el nombre en hash del archivo. Ver la definición en el archivo `pasoapaso.md` y en el proyecto `archivos` de esta clase dentro del archivo `/database/db.js`.

Luego en el método get que usemos para mostrar las imágenes en una lista vamos a tener que volver a usar el nombre de usuario del objeto sesión para poder consultar la base de datos y que nos devuelva los nombres de archivo de sus imágenes:

```javascript
router.get('/upload', (req, res, next) => {
    const username = req.session.user;
    const userImages = db.getAllUserImages(username);
    const imgPaths = userImages.map(entry => '/uploads/' + entry.filehash);
    res.render('upload', { title: 'Página para subir archivos', images: imgPaths });
});
```

En el ejemplo de arriba, usamos la función `db.getAllUserImages(username)` para obtener la lista de entradas de la tabla de imágenes que tienen al usuario actual como llave relacionada.

El ejemplo se ve un poco complicado por dos razones. Una es que `getAllUserImages` devuelve un arreglo de objetos que representan todas las entradas de la tabla de imágenes que le pertenecen a ese usuario. Por eso hay que usar el método `map` del objeto arreglo que devuelve un nuevo arreglo pero solo con el valor de la propiedad `filehash` concatenada con la ruta relativa a la carpeta `/uploads`. Esto es porque esa lista de nombres de archivos se la pasamos a la plantilla para que genere dinámicamente la galería en la página HTML.

Luego para que la carpeta `/uploads` esté disponible como recurso público la tenemos que configurar con el siguiente _middleware_ de aplicación donde se especifica el punto de montaje y la carpeta a servir como argumento al método `static`.

```javascript
app.use('/uploads', express.static('uploads'));
```

El resto de los detalles los vemos en `pasoapaso.md` y los vamos haciendo en clase.
