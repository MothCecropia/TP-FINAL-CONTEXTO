# Paso a paso en la carpeta de nuestro proyecto final

1. Ingresar por línea de comandos a la carpeta de nuestro proyecto e instalar el paquete `formidable` como dependencia de producción:

```bash
npm i formidable
```

2. Como vamos a utilizar las rutas de usuario, tenemos que importar la función `formidable`, que está contenida dentro del módulo `formidable` en el archivo `/routes/user.js`. Para eso utilizamos desestructuración:

```javascript
const { formidable } = require('formidable');
```

3. Del lado del cliente, el formulario puede estar embebido en otra página, por ejemplo en `/user/profile`, pero para simplificar este ejemplo vamos a crear una página en la ruta de usuario `/user/upload` que contenga solo un formulario para subir archivos:

```javascript
router.get('/upload', (req, res, next) => {
    res.render('upload', { pageTitle: 'Página para subir archivos' });
});
```

> Nota: El _middleware_ `restricted`, que actúa a nivel de router, se puede comentar para hacer pruebas sin logueo y luego descomentar.

4. Luego creamos un archivo para la plantilla en `/views/uploads.ejs` que contenga el formulario configurado para que envíe la petición con el método HTML POST a la ruta `/user/upload`, con la propiedad `enctype="multipart/form-data"` y un etiqueta `<input>` de tipo `"file"`. También podemos hacer que la etiqueta `<input>` reciba múltiples archivos definiendo la propiedad `multiple`:

```html
<%- include('head') %>
    <form action="/user/upload" method="post" enctype="multipart/form-data">
        <div>
            <label for="datosID">Subir archivo</label>
            <input type="file" name="userFiles" id="datosID" accept="image/png, image/jpeg" multiple required />
            <input type="submit" name="submit" />
        </div>
    </form>
<%- include('foot') %>
```

5. Creamos la carpeta `/uploads` en la raíz de nuestro proyecto, al mismo nivel que `app.js`. Ahí se van a subir los archivos, si la carpeta no existe los archivos no se guardan en ninguna parte.

```bash
mkdir uploads
```

Y agregar en `app.js` la configuración para que la carpeta `/uploads` se pueda usar como recurso público con el _middleware_ `static`. Los directorios configurados con este _middleware_ quedan como recursos estáticos accesibles desde las páginas que generamos.

```javascript
app.use('/uploads', express.static('uploads'));
```

Por ejemplo, cuando queramos insertar la ruta de una imagen subida por le usuario en `ref` vamos a tener que poner la ruta absoluta `'/uploads/hashdelarchivo'`.

> Nota: Esto es para simplificar las cosas, las imágenes de les usuaries podrían ser privadas.


6. Luego creamos el método POST como _endpoint_ de usuario en la ruta `/user/upload`.

```javascript
router.post('/upload', (req, res, next) => {
    const form = formidable({
        uploadDir: 'uploads',
        filter: ({ mimetype }) => {
            const supportedTypes = new Set(['image/jpeg', 'image/png']);
            return mimetype && supportedTypes.has(mimetype);
        }
    });

    form.parse(req, (err, fields, files) => {
        if(err) {
            next(err);
            return
        }
        console.log('*** Valores de los campos de texto:', fields)
        console.log('*** Array de archivos enviados (si hay más de uno):', files);
        console.log('*** Archivo enviado', files.userFiles[0]);
        res.json({ fields, files });
    });
});
```


7. **Probar que todo ande haciendo `console.log`**.


8. Actualizar el archivo que crea la base de datos para crear una tabla que guarde las imágenes. El archivo `/database/create_user.sql` queda así:

```sql
-- Crear las si no existen en la base de datos.
-- El hash de bcryt es de 60 caracteres.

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

9. Borrar el archivo `user.db` para que cree todo de nuevo y no produzca ningún error por estar desactualizada la base de datos.

10. Agregar las nuevas funciones para manejar la tabla de imágenes a `/database/db.js`

```javascript
/**********************************************************************
 * Funciones nuevas
 **********************************************************************/

/**
 * Agrega la ruta de una imagen a la tabla de imágenes
 * junto con el usuario al que pertenece.
 *
 * @param {string} username
 * @param {string} path
 */
exports.addUserImage = (username, path) => {
    let stmt = db.prepare('INSERT INTO user_images VALUES(?, ?)');
    stmt.run(username, path);
}

/**
 * Comprueba la imagen existe en la base de datos para el usuario.
 *
 * @param {string} username
 * @returns boolean
 */
exports.userImagenExists = (username, path) => {
    let stmt = db.prepare('SELECT filehash FROM user_images WHERE username=? AND filehash=?');
    let value = stmt.get(username, path);
    if(!value) return false;
    else return true;
};

/**
 * Borra una de las imágenes del usuario.
 * ¡EL ARCHIVO HAY QUE BORRARLO A PARTE CON fs!
 *
 * @param {string} username
 * @param {string} path
 */
exports.deleteUserImage = (username, path) => {
    let stmt = db.prepare('DELETE FROM user_images WHERE username=? AND filehash=?');
    stmt.run(username, path);
}

/**
 * Retorna un array con las rutas de todas
 * las imágenes del usuario.
 *
 * @param {string} username
 * @returns array
 */
exports.getAllUserImages = (username) => {
    let stmt = db.prepare('SELECT filehash FROM user_images WHERE username=?');
    return stmt.all(username);
}
```

Y modificar la función log para que también imprima la tabla de imágenes:

```javascript
/**
 * Imprime el contenido de la base de datos.
 */
exports.log = () => {
    let data = db.prepare('SELECT rowid, * FROM users').all();
    console.log('Tabla users:');
    console.log(data);
    data = db.prepare('SELECT rowid, * FROM user_images').all();
    console.log('Tabla user_images:');
    console.log(data);
};
```

11. Provisoriamente see puede agregar en `/views/user.ejs` un enlace a `/user/upload`.

```html
<%- include('head') %>
    <h1>Página de usuario</h1>
    <p>Acá lxs usuarixs pueden hacer cosas o ir a lugares</p>
    <a href="/user/upload">Subir imágenes</a>
<%- include('foot') %>
```

Y agregar `render` en la ruta principal de usuario en el archivo `/routes/user.js`.

```javascript
router.get('/', (req, res, next) => {
    res.render('user', { title: 'Página de usuarix' });
});
```

12. Agregar una galería a las vistas creando el archivo `/views/galeria.ejs` con el siguiente contenido (es el ejemplo del for que vimos antes):

```html
<% for(let img of locals.images) { -%>
    <div>
        <img src=<%= img %> alt="imagen de usuario" width=400>
    </div>
<% } %>
```

Y agregar la galería debajo del formulario de `/user/upload` en la plantilla `/views/upload.ejs`, el archivo queda de la siguiente manera:

```html
<%- include('head') %>
    <form action="/user/upload" method="post" enctype="multipart/form-data">
        <div>
            <label for="datosID">Subir archivo</label>
            <input type="file" name="userFiles" id="datosID" accept="image/png, image/jpeg" multiple required />
            <input type="submit" name="submit" />
        </div>
    </form>
<%- include('galeria', { images: images }) %>
<%- include('foot') %>
```

13. Importar el módulo `database/db.js` en el archivo `/routes/user.js`:

```javascript
const db = require('../database/db.js');
```

14. Modificar los métodos `get` y `post` de las rutas de `/user/upload` en el archivo `/routes/user.js` para que queden de la siguiente manera:

```javascript
/**
 * Endpoint para subir archivos.
 */

router.get('/upload', restricted, (req, res, next) => {
    const username = req.session.user;
    const userImages = db.getAllUserImages(username);
    const imgPaths = userImages.map(entry => '/uploads/' + entry.filehash);
    res.render('upload', { title: 'Página para subir archivos', images: imgPaths });
});


router.post('/upload', restricted, (req, res, next) => {
    const form = formidable({
        uploadDir: 'uploads',
        filter: ({ mimetype }) => {
            const supportedTypes = new Set(['image/jpeg', 'image/png']);
            return mimetype && supportedTypes.has(mimetype);
        }
    });

    form.parse(req, (err, fields, files) => {
        if(err) {
            next(err);
            return
        }

        const username = req.session.user;

        for(let img of files.userFiles) {
            console.log('***', username, img.newFilename, img);
            db.addUserImage(username, img.newFilename);
        }

        db.log();

        res.redirect('/user/upload');
    });
});
```

15. Volver a borrar el archivo de la base de datos si los volvieron a crear (o si aún está ahí). Luego, **cada vez que borren la base de datos van a tener que borrar los archivos de la carpeta `/uploads` (ocupan mucho espacio)**.

```bash
rm user.db
```

17. **Crear un usuario, loguearse y probar de subir imágenes. Tiene que mostrar las imágenes que se van subiendo debajo del formulario.**
