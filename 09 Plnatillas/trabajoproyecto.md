# Agregando plantillas al proyecto

Estos pasos se deben aplicar sobre el proyecto en el que venimos trabajando en las últimas clases.


1. Instalara el paquete ejs en el proyecto como dependencia de producción.

```bash
npm i ejs
```


2. Crear la carpeta `views` dentro de la estructura del proyecto.

Las carpetas quedan de la siguiente manera en el proyecto:

```tty
database/
routes/
views/
app.js
package.json
```

> Nota: La carpeta `views` contiene las páginas login y signup que hay que pasar a plantillas de la misma manera que vamos a hacer con index.


3. Configurar el motor de plantillas en la aplicación.

En el archivo `app.js`, en la sección donde configuramos el puerto con el método `set` que configura el objeto de la `app` agregamos lo siguiente:

```javascript
// Motor de plantillas
app.set('views', './views');
app.set('view engine', 'ejs');
```

Esto configura la carpeta `./views` como el lugar donde se guardan las plantillas y la propiedad `'view engine'` de la aplicación con el valor `'ejs'`.


4. Crear los archivos ejs `head.ejs`, `foot.ejs` e `index.ejs`.

Para crear una organización simple de las páginas web hay que separar las secciones que se repiten de alguna manera.

Para hacer un diseño simple, en el archivo `head.ejs` va el contenido de la página HTML hasta la etiqueta de apertura `<body>`.

```html
<!DOCTYPE html>
<html lang="es">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title><%= title -></title>
</head>
<body>
```

Y en el archivo `foot.ejs` vamos a poner la parte de abajo donde figuran los datos del foot (autor, copyright, información de contacto y demás). Esta plantilla cierra las etiquetas `</body>` y `</html>` que abrimos en `head.ejs`, pero antes crea una etiqueta `<foot>` que se puede adaptar luego.

```html
    <footer>
        <p>Author: Mi Nombre<br>
        <a href="mailto:usuario@email.com">usuario@email.com</a>
        </p>
    </footer>
</body>
</html>
```

Es importante no dejar espacios y respetar las sangrías teniendo en cuenta la página HTML que se va a generar porque es lo que luego se lee en el navegador y al corregir errores.

Por último, en el archivo `index.ejs` vamos a poner el contenido del cuerpo de la página principal pero incluyendo las plantillas `head.ejs` y `foot.ejs` antes y después de este.

```html
<%- include('head') -%>
    <h1>Encabezado en la página principal dentro de body</h1>
    <p>Párrafo en la página principal dentro de body.</p>
<%- include('foot') -%>
```

Las líneas 1 y 4 de arriba, que incluyen la cabeza y el pié de la página usan la etiqueta ejs de apertura `<$-` que no escapa los caracteres especiales porque estos son código HTML que definimos en las otras plantillas, y cierran con la etiqueta ejs `%>`.


5. Agregar la función de renderizado a la petición de la página principal en `./routes/index.js`.

En el método GET de la ruta `'/'` usamos la función `res.render` y le pasamos solo el nombre de la plantilla como está en la carpeta `./views`, en este caso `'index'` con un objeto que contiene las variables locales de esa plantilla, en este caso `{ title: 'Un título' }`.

```javascript
router.get('/', (req, res, next) => {
    res.render('index', { title: 'Página principal' });
});
```

Si probamos la página principal con `npm run dev` deberíamos obtener el siguiente código HTML en el navegador. Para poder verlo se pincha con botón derecho y se selecciona que muestre el código fuente de la página web. En chrome el atajo de teclado es `ctr-u`

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Página principal</title>
</head>
<body>
    <h1>Encabezado en la página principal dentro de body</h1>
    <p>Párrafo en la página principal dentro de body.</p>
    <footer>
        <p>Author: Mi Nombre<br>
        <a href="mailto:usuario@email.com">usuario@email.com</a>
        </p>
    </footer>
</body>
</html>
```


6. **Opcionalmente** podemos configurar `nodemon` para que monitoree los cambios en los archivos _ejs_ (y se puede agregar _sql_) en el script `package.json` modificando el comando `"dev"` con la opción `-e` y las extensiones que usamos unidas por comas:

```json
    "dev": "nodemon -e js,ejs,sql,json app.js"
```

Al iniciar el comando `nodemon` con `npm run dev` se pueden ver las extensions que monitorea en donde dice `watching extensiones:`:

```bash
[nodemon] 3.0.1
[nodemon] to restart at any time, enter `rs`
[nodemon] watching path(s): *.*
[nodemon] watching extensions: js,json,ejs,sql
[nodemon] starting `node app.js`
```

> Nota: Esto es opcional, las plantillas generan las páginas dinámicamente y los cambios se pueden visualizar actualizando la página. Tiene como ventaja que reinicia todo pero eso implica que si estamos probando con un usuario logueado nos tenemos que loguear de nuevo, por ejemplo.
