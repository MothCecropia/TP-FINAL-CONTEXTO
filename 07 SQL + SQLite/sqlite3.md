# Paquete better-sqlite3

La librería [better-sqlite3](https://www.npmjs.com/package/better-sqlite3) provee el motor de [SQLite](https://sqlite.org/index.html) y una API **sincrónica** para trabajar con bases de datos en Node.js.

Documentación de la API en línea:

https://github.com/WiseLibs/better-sqlite3/blob/master/docs/api.md

Esta librería actúa como RDMS (_Relational Database Management System_ en inglés) y nos simplifica la instalación. Todos los principios de SQL se aplican y su API, al ser **sincrónica** nos simplifica muchas cosas por el momento.


# Agregar better-sqlite3 a la estructura

Trabajar sobre _una copia_ la carpeta `estructura` de la sección anterior **Estructuva MVC**.

Inicializar los paquetes del proyecto, abrir la termina y ejecutar npm install.

```bash
npm install
```

Como el proyecto `estructura` ya especifica los paquetes que usa, hacer `npm install` sin argumentos instala las dependencias listadas en `package.json`.

Para agregar el paquete `better-sqlite3` lo instalamos como dependencia del proyecto.

```bash
npm install better-sqlite3
```

Crear una carpeta llama `database` en la raíz del proyecto para poner dentro un script, `db.js`, que maneja la base de datos. Las funciones y objetos de estos archivos luego son importadas desde `app.js` que es el punto de entrada a la aplicación servidor.

La estructura queda de la siguiente manera:

```bash
node_modules
database
  db.js
routes
  index.js
  user.js
views
  about.html
  index.html
  login.html
  profile.html
  signup.html
  user.html
app.js
package-lock.json
package.json
```

> Nota: El proyecto ya contiene los formularios para _signup_ y _login_ que ahora vamos a utilizar para enviar los datos a la base de datos.

## Agregar la lógica de better-sqlite3 a database/db.js

En el archivo `./database/db.js` es el que se va a encargar de importar, crear y configurar `sqlite3`.

Lo primero es importar los módulos necesarios, `better-sqlite3`, `fs` para poder leer archivos y `path` para poder configurar la ruta de los archivos.

El módulo `better-sqlite3` devuelve un objeto que maneja la base de datos que lo guardamos en la constante `Database`.

```javascript
const Database = require('better-sqlite3');
const fs = require('fs');
const path = require('path');
```

El siguiente paso es abrir o crear una base de datos en el disco rígido con el objeto `Database` del módulo `better-sqlite3`.

```javascript
// Abre/crea una base de datos en disco rígido.
const db = new Database('users.db', { verbose: console.log });
```

Los siguiente que vamos a hacer es **crear un script _SQL_** en un archivo aparte en `database/create_users.sql` donde vamos a poner los comandos para crear las tablas. Dentro de ese archivo vamos a poner los siguiente comandos:

```sql
-- Crear la tabla para usuario si no existe en la base de datos.

CREATE TABLE IF NOT EXISTS users
(
    username varchar(255) NOT NULL UNIQUE,
    email varchar(255) NOT NULL UNIQUE,
    password varchar(255) NOT NULL
)
```

La primera línea es un comentario de línea, los comentarios en _SQL_ se escriben con `--` y van hasta el final de la línea (simil `//` en JS).

Lo siguiente es la creación de la tabla de manera condicional:

```sql
CREATE TABLA IF NOT EXISTS users()
```

Al comando `CREATE TABLE user()` le agregamos la condición `IF NOT EXISTS` para que, si no existe la tabla la crea y, si ya existe no haga nada. Con esto nos garantizamos que la primera vez que iniciamos el servidor nos cree la tablas y en los siguiente inicios reutilice la tabla ya creada.

Dentro de la tabla definimos los campos de la entradas:

```sql
    username varchar(255) NOT NULL UNIQUE,
    email varchar(255) NOT NULL UNIQUE,
    password varchar(255) NOT NULL
```

A los campos `username` y `email` le agregamos dos condiciones: Que el campo no pueda tener el valor nulo con `NOT NULL` y que el valor del campo sea único en toda la tabla `UNIQUE`. Al siguiente campo solo le agregamos la condición de que no pueden contener `null` como valor. Esto hace que los tres campos sean obligatorios y que el primero, además, sea un identificador único para el nombre de usuario dentro del sitio web (no puede haber dos usuarios con el mismo nombre). Con esto ya tenemos todo lo necesario para agregar usuarios de manera simple.

Volviendo al archivo `database/db.js`, lo siguiente que tenemos que hacer es cargar este archivo para que lo ejecute `better-sqlite3`.

```javascript
const filePath = path.join(__dirname, 'create_users.sql');
const file = fs.readFileSync(filePath, 'utf-8');

// Crea la tabla si no existe, `exec` es lo mismo que `run` pero se usa para hacer varias cosas de uan.
db.exec(file);
```

El código de arriba une el nombre del archivo al directorio del script (`database` dentro de nuestro proyecto) y lo lee de manera sincrónica con `fs.readFileSync`. El contenido del archivo, el script _SQL_, se carga como cadena de caracteres leídos con la condifición _UTF-8_ en la constante `file`. Por último, le pasamos la cadena de caracteres a la base de datos creada para que la ejecute con el método `exec`.

La base de datos ya está configurada. Para poder ver su contenido a medida que hagamos pruebas tenemos que crear una consulta que imprima los registros de la base de datos. Como estas funciones las vamos a utilizar desde otros módulos las vamos a exportar. CommonJS nos permite ir agregándole campos al objeto exports en vez de cargarlos todos al final:

```javascript
exports.log = () => {
    let data = db.prepare('SELECT rowid, * FROM users').all();
    console.log(data);
};
```

Con el código de arriba, a los exports del módulo `db.js` le agregamos una función, como propiedad, llamada `log`, que va a estar disponibles cuando hagas `require` desde otro múdulo.

La función `log` hace dos cosas:

- Prepara una consulta con un comando _SQL_ (método `prepare` del objeta `Database`).
- Evalúa la consulta pidiendo todos los resultados con el método `all`.

Para poder agregar registros debemos crear otra función que prepare una consulta de inserción con _placeholders_ para los valores específicos que luego nos pasará el formulario.

```javascript
exports.addUser = (username, email, password) => {
    let stmt = db.prepare("INSERT INTO users VALUES (?, ?, ?)");
    stmt.run(username, email, password);
}
```

Para poder comprobar si un usuario existe tenemos que agregar otra función con una consulta `SELECT`. Si devuelve un resultado al consultar por le nombre de usuario, eso quiere decir que el usuario existe. Como el resulta solo puede ser uno o ninguno, utilizamos el método `get` para evaluar la consulta.

```javascript
exports.userExists = (username) => {
    let stmt = db.prepare('SELECT username FROM users WHERE username=?');
    let value = stmt.get(username);
    if(!value) return false;
    else return true;
};
```

## Cerrar la base de datos de manera segura

Para que no se pierdan datos o queden procesos colgados, vamos a agregar estas líneas al final del script `db.js`. Esto se encarga de monitorear la aplicación _Node_ (el proceso) y según distintos casos de dalida cerrar la base de datos.

```javascript
// Siempre cerrar la conexión, apagar, al terminar.
// ste código sirve luego para el servidor express.
process.on('exit', () => db.close());
process.on('SIGHUP', () => process.exit()); // Cierre de la terminal.
process.on('SIGINT', () => process.exit()); // Ctrl-C.
process.on('SIGTERM', () => process.exit()); // Ctrl-D.
```

# Probar la base de datos con los fromularios

En `routes/index.js` se importa el módulo `db.js` que acabamos de crear.

```javascript
const db = require('../database/db.js');
```

Este módulo lo vamos a usar para comprobar los datos de las peticiones _POST_ con los de la base de datos, tanto en _signup_ como _loguin_. Por el momento solo vamos a comprobar si el usuario existe y si el usuario se puede agregar en _signup_, y si el usuario existe en _login_. A cada petición se hace un log de la base de datos para ver su estado.

```javascript
router.post('/signup', (req, res, next) => {
    const { username, email, password } = req.body;

    if(db.userExists(username)) {
        res.send('Error: El nombre de usuario ya existe');
        return
    }

    // Se agrega el usuario.
    db.addUser(username, email, password);
    // Se muestra la tabla completa *** BORRAR.
    db.log()

    // Se redirecciona a login.
    res.redirect('/login');
});
```

```javascript
router.post('/login', notlogged, (req, res, next) => {
    const { username, password } = req.body;
    
    if (!db.userExists(username)) {
      res.send('Error: El nombre de usuario no existe');
      return
    }

    // El usuario se pudo loguear (no estamos verificando la contraseña).
    res.redirect('/user');

    // Log para ver los datos de la base de datos *** BORRAR.
    db.log();
});
```

Para completar el ciclo de logueo y deslogueo vamos a agregar un enpoint sin página web que luego vamos a copmletar con la lógica de sesión en la siguiente clase. Por ahora solo se redirige a _home_.

```javascript
router.get('/logout', (req, res, next) => {
    // Enpoint de cierre de sesión, redirecciona a home.
    res.redirect('/');
});
```
