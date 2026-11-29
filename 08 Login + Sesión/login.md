# Login + sesión

En esta sección vamos a tomar la estructura del proyecto vista en la sección **SQL + SQLite** (disponible en la carpeta `estructura`) y le vamos a ir agregando los recursos necesarios para guardar usuarios con clave de acceso. Luego, en el archivo [session](session.md) vamos a agregar los recursos necesarios para generar una sesión que guarde el estado del/la usuario/a al navegar por la página.

Todo lo vamos a ir viendo y haciendo como taller. **Esta sección es también una práctica de programación**. Partiendo de una base de código (trabajo previo), la vamos a ir modificando para agregarle funcionalidad. Para esto vamos a tener que ir revisitando las distintas secciones del código del servidor. Esto lo hacemos así porque cuando se trabaja en proyectos modularizados tenemos que tener bien claro dónde está cada cosa y cuál es su función. Tenemos que conocer, y mantener en la cabeza, qué hace y cómo funciona cada uno de nuestros archivos. Luego, cuando surjan errores sabremos dónde hay que ir para corregirlos.

# Password hash

Las contraseñas no se almacenan como tales, solo el/la usuario/a tiene que saber su contraseña y nadie más. Si está almacenada como texto en la base de datos, cualquiera con acceso a la base de datos puede ver la contraseña. Para evitar esto, lo que se hace es codificar las contraseñas de manera que sea difícil descodificarlas. Esto se hace mediante algoritmos criptográficos que se basan la factorización de números primos y otros condimentos como la sal.

> Nota: La multiplicación de dos números primos al azar da otro número que solo puede ser el producto de los números originales. No se conoce una forma directa (eficiente) de calcular los dos factores originales, solo se puede hacer por fuerza bruta o heurística.

No vamos a entrar en los detalles criptográficos, solo vamos a utilizar las funciones de encriptación sincrónicas del módulo `bcrypt` de manera muy básica. _Demás está decir que nuestro sitio no va a ser seguro para producción, estamos viendo solo cuestiones básicas de la estructura general de un sitio web, hay muchas cosas que pueden fallar si no se tiene cuidado_.

Del módulo `bcrypt` vamos a usar solo dos funciones: `hashSync` y `compareSync`. La primera recibe la contraseña y la _sal_ como parámetros y nos devuelve el hash de la contraseña. El hash es lo que guardamos en la base de datos y consiste en una cadena de caracteres que contiene la contraseña encriptada según el formato de bycript. La segunda función recibe la contraseña y el hash, y se fija si la contraseña coincide con la que está almacenada en el hash. Si esta función nos devuelve verdadero es que a contraseña es correcta, para esto repite el proceso de encriptación internamente.

> Función Hash: Es una función que recibe datos de un dominio de entrada y los convierte en datos pertenecientes a otro dominio más específico y acotado. Por ejemplo, los datos de entrada pueden ser texto de logitud variable y la función de hash convierte ese texto en una secuencia alfanumérica única que identifica exactamente el texto de entrada utilizando una logitud fija de caracteres. Se utiliza en criptografía pero también sirve para muchas otras cosas, por ejemplo, para generar identificadores únicos (IDs), que se pueden utilizar como llaves de un diccionario o referencias a objetos para agilizar la búsqueda y recuperación de la información. La función de hash es reversible, teniendo el hash se puede recuperar la cadena de caracteres que la generó.

# Enlaces

https://www.npmjs.com/package/bcrypt

https://en.wikipedia.org/wiki/Bcrypt

https://en.wikipedia.org/wiki/Salt_(cryptography)

Seguridad, que es algo que les da curiosidad: https://developer.mozilla.org/en-US/docs/Learn/Server-side/First_steps/Website_security


# Login y signup

Los siguientes pasos se trabajan sobre el proyecto previo llamado `estructura` que está como material de la sección **SQL + SQLite** (copiar la carpeta en otra hubicación para trabajar).

0. Hacer `npm install` o borrar las dependencias de `package.json` e instalar nuevamente los siguientes paquetes (para evitar conflictos con las versiones viejas):

```tty
npm install express better-sqlite3
npm install nodemon -D
```

1. Revisar los formularios `signup.html` y `login.html` de la carpeta `/views`. Con los campos/nombres `username`, `email` y `password` para _signup_ y `username` y `password` para _login_. Nota: Esto luego lo vamos a reemlazar por plantillas, ahora necesitamos los formularios como páginas estáticas para probar que todo ande.

2. Revisar que se envíen los formularios signup y login desde los métodos GET de `/routes/index.js`.

```javascript
    res.sendFile('signup.html', { root: PATH });
    ...
    res.sendFile('login.html', { root: PATH });
```

3. Agregar los log en los métodos post de las rutas POST `/signup` y `/login`, por ejemplo, en el método POST de `/signup` sería:

```javascript
    const { username, email, password } = req.body;
    console.log('*** POST SIGNUP', username, email, password);
```

**Por ahora solo reenviamos la información al navegador y logueamos las cosas en la terminal del lado del servidor para comprobar que todo ande.**

4. Probar que **todo** ande escribiendo las rutas en el navegador.

5. Agregar el paquete de encriptación para las contraseñas.

```bash
npm i bcrypt
```

6. Revisar la carpeta `database` en la raíz de proyecto y los scripts realizados en la sección **SQL + SQLite**, `create_users.db` y `db.js`.

En el archivo `create_users.db` reemplazar el campo `password` por `hash`, debe quedar así:

```sql
CREATE TABLE IF NOT EXISTS users
(
    username varchar(255) NOT NULL UNIQUE,
    email varchar(255) NOT NULL,
    hash varchar(255) NOT NULL
)
```

7. Modificar los nombres de las variables en `db.js`, `password` por `hash` en la función que agrega el usuario a la base de datos, debe quedar así:

```javascript
exports.addUser = (username, email, hash) => {
    stmt = db.prepare("INSERT INTO users VALUES (?, ?, ?)");
    stmt.run(username, email, hash);
}
```

8. Crear la lógica de registro en el método post de la ruta `/signup` en el archivo `/routes/index.js`.

Arriba de todo en la sección de `requires` arriba del _require_ del módulo `../database/db.js` ponemos el de `bycrypt`, debe quedar así:

```javascript
const bcrypt = require('bcrypt');
const db = require('../database/db.js');
```

Luego la función `post` de `'signup'` agregamos `bcrypt.hashSync` para crear el _hash_ y se lo pasamo a `addUser` en vez de _password_, debe quedar así:

```javascript
router.post('/signup', (req, res, next) => {
    const { username, email, password } = req.body;

    if (db.userExists(username)) {
        res.send('Error: el usuario ya existe vaya a /login');
        return
    }

    const hash = bcrypt.hashSync(password, 10);  // round = 2 ** 10;
    db.addUser(username, email, hash);
    // redirect
    res.send('El usuario se registró correctamente vaya a /login');
});
```

9. Crear la comprobación del password en post de `/login`. Para esto vamos tener que crear una función auxiliar que se encargue de:

- Comprobar que el usuario exista en la base de datos, si no existe devuelve `false`.
- Obtener el hash del usuario de la base de datos que guardamos al crear el usuario en signup.
- Comparar el password que se envía en login devuelva el mismo hash que el que se guardó.
- Si coincide retornamos `true`, en caso contrario retornamos `false`.

Esta función va a necesitar los parámetros `username` y `password` para poder hacer la comprobación. La función authenticate se define como:

```javascript
function authenticate(username, password) {
    if (!db.userExists(username)) return false
    const hash = db.getHash(username);
    const ok = bcrypt.compareSync(password, hash);
    if (ok) return true
    else return false
}
```

Para obtener el `hash` de un usuario determinado de la base de datos tenemos que crear una función en el módulo `db.js` que obtenga este valor según el nombre de usuario:

```javascript
exports.getHash = (username) => {
    let stmt = db.prepare('SELECT hash FROM users WHERE username=?');
    return stmt.get(username).hash;
}
```

Por último hay que hacer la función de la ruta login para que compruebebe la autenticación con la función `authenticate` definida arriba. Si el login es correcto redireccionamos a la página de usuario, si falla tenemos que enviar un mensaje de error.

```javascript
router.post('/login', (req, res, next) => {
    // Recibir los datos del formulario.
    const { username, password } = req.body;
    const ok = authenticate(username, password);

    if(ok) {
        res.redirect('/user');
    } else {
        res.send('Error, usuario o constraseña incorrectos.');
    }

    // Log para ver los datos de la base de datos (BORRAR LUEGO).
    db.log();
});
```

10. Hasta aquí tenemos el acceso a la base de datos y la encriptación y comprobación de la contraseña. Probar que todo ande.
