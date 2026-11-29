# express-session

Para poder crear sesiones de usuario con _express_ vamos a utilizar el módulo `express-session` que provee la funcionalidad básica para trabajar con _cookies_ de sesión.

Las _cookies_ de sesión son información única que se envía para identificar a cada cliente en distintos agentes, simplemente guardan un identificador de sesión basado en el dominio para cada dispositivo. Pero no vamos a trabajar con sesiones concurrentes. Lo que importa es que es un identificador único de sesión para que el servidor sepa que tiene que enviar información específica.

Las _cookies_ en sí son información que se envía en el encabezado HTTP y sirven para guardar la información de las sesiones de usuarios/as, guardar preferencias de un sitio o hacer seguimiento. No vamos a entrar en detalle con esto, les dejo un enlace en castellano con algo más de información que podemos repasar en clase junto con la documentación del módulo (ver enlaces).

Dentro del servidor _express_ vamos a trabajar con el objeto `session` que se crea cuando instalamos el _middleware_ a nivel de aplicación provisto por el paquete `express-session`. El objeto `session` guarda la información de sesión para cada usuario del lado del servidor, esta información no es la _cookie_ sino propiedades que se le agregan al objeto `session` para trabajar con él. Más abajo vamos a ver que para identificar al usuario/a solo vamos a almacenar su nombre y dejar que `express-session` se encargue del resto.

# Enlaces

https://github.com/expressjs/session#readme

Nota: Una explicación de las cookies, general e incompleta, ver recurso en internet: https://ull-esit-pl-1617.github.io/estudiar-cookies-y-sessions-en-expressjs-victor-pamela-jesus/cookies/chapter1.html


# Session

Los pasos a seguir son la continuación de [login](login.md) hecho sobre la estructura de rutas definida en estructura.md. Esto lo debemos hacer completando el mismo proyecto.

11. Instalar el paquete `express-session`

```bash
npm i express-session
```

12. Agregar la la configuración de la sesión en `app.js`:

```javascript
const session = require('express-session');

// Lo siguiente va en la sección de configuración del middleware a nivel de aplicación
// debajo de la parte en que se agrega urlencoded.

// Middleware global de sesión.
app.use(session({
    resave: false, // No guarda el objeto en el almacén de sesiones si este no fue modificado durante el procesamiento de la petición.
    saveUninitialized: false, // No guardar sesiones no inicializadas (nuevas y no modificadas) en el almacén.
    secret: 'shhhh, very secret'  // Clave de cifrado para firmar el ID de la sesión.
}));
```

13. Ahora, con el middleware `session()` el objeto `req` va a tener la propiedad  `req.session` que es un objeto de tipos `Session` que contiene la _cookie_ que se usa para pasar información entre el cliente y el servidor.

Probar haciendo log del objeto `req.session` en el método get de la ruta `/` del archivo `/routes/index.js`.

```javascript
router.get('/', (req, res, next) => {
    console.log('*** LOG SESSION INDEX:', req.session);
    res.send('ruta /');
});
```

Tiene que imprimir en la consola el objeto `Session`:

```javascript
Session {
  cookie: { path: '/', _expires: null, originalMaxAge: null, httpOnly: true }
}
```

**RECORDAR BORRAR/COMENTAR TODOS LOS console.log QUE UTILIZAMOS PARA HACER PRUEBAS DE FUNCIONAMIENTO**

14. Ahora tenemos que modificar el método post de la ruta `/login` del archivo `/routes/index.js` para que cuando el usuario se haya autenticado correctamente se cree la información de la sesión que viaja con la _cookie_. Vamos a cumplir con las siguientes condiciones:

- Si la autenticación es exitosa se crea la sesión, de lo contrario podemos guardar un mensaje de error en la propiedad `error` del objeto `session` de `req`.
- Cuando creamos/regeneramos (el método se llama "regenerar" y crea o regenera) los datos de la sesión guardamos el nombre del usuario y un mensaje en la propiedad `success` del objeto `session` de `req`.
- Luego redireccionamos a la ruta de usuario `/user` que es la página que se muestra luego del login.

Nota: Esto se hace con el método `req.session.regenerate()` que es _asincrónico_, por eso hay que hacerlo dentro de un _callback_ que se le pasa como argumento.

La modificación de la ruta `/login` queda de la siguiente manera:

```javascript
router.post('/login', (req, res, next) => {
    const { username, password } = req.body;
    const ok = authenticate(username, password);

    if (ok) {
        req.session.regenerate(() => {
            req.session.user = username;
            req.session.success = `Authenticated as ${username}`;
            res.redirect('/user');
        });
    } else {
        req.session.error = 'La autenticación falló, revise su nombre de usuario y contraseña';
        res.redirect('/login');
    }
});
```

15. Desde el archivo `/routes/user.js` e pueden comprobar los valores de `req.session` haciendo `console.log('*** req.session:', req.session);` en el método get de `/` (raíz del enrutador) y, en el archivo `/routes/index.js` haciendo `console.log('*** session:', req.session);` en el método get de `/login` que es para cada caso donde se redirecciona al cliente en caso de éxito o error.


16. De la misma manera que creamos/regeneramos el objeto `session` cuando un usuario se loguea tenemos que borrar los datos de la sesión cuando se desloguea. Para esto creamos la ruta `/logut` con el método get en `/routes/user.js`. A esta ruta se va a redireccionar al usuario cuando presiones el botón de logout y es la que se va a encargar de borrar el objeto `session`. Esto se hace con el método `destroy` del objeto `session`.

> Nota: Al igual que `regenerate`, `destroy` es asincrónico y por lo tanto lo que se deba hacer luego de destruida la sesión, en este caso redireccionar al usuario a la página principal, debe hacerse en el _callback_ que se pasa como argumento.

```javascript
router.get('/logout', (req, res) => {
    // Destruye los datos de la sesión que se regeneran para la próxima petición.
    // El usuario queda deslogueado y se lo redirecciona a la página principal.
    req.session.destroy(() => {
        res.redirect('/');
    });
});
```

16. Lo último que falta es un mecanismo para restringir la página privada de la sesión de les usuaries y hacer las redirecciones en caso de que se quiera acceder a las rutas sin haberse registrado.

Para esto vamos a crear un _middleware_ que vamos a agregar a las rutas restringidas de `/user` para que se ejecute **antes** de la función que procesa las peticiones en esas rutas. Este nuevo _middleware_ primero se va a fijar que esté alguno de los datos de registro de la sesión y en base a eso le va a pasar el control a la función que procesa la request en caso de que el usuario esté registrado, de lo contrario va a redireccionar a una ruta pública.

Para comprobar si el usuario está registrado vamos a usar la propiedad `user` que le agregamos al objeto `session` cuando regeneramos la sesión en `/login`. Dentro de `/routes/user.js` vamos a definir la siguiente función para el módulo:

```javascript
function restricted(req, res, next) {
    if (req.session.user) {
        // Le pasa el control al próximo middleware que muestra la página de usuario.
        next();
    } else {
        // Guarda un mensaje de error en la sesión y redirecciona a la ruta /login que es pública.
        // Puede ser otra ruta como _home_ u otra página de error.
        // No llama a next() por lo que genera una respuesta y corta la cadena de middlewares.
        req.session.error = 'Access denied!';
        res.redirect('/login');
    }
}
```

La función de arriba se declara en `/routes/user.js` luego de la sección de importaciones.

17. En las rutas del módulo user vamos a agregar el _middleware_ que definimos arriba. Tenemos dos opciones, muestro ambas pero vamos a utilizar la segunda.

**Primera**: Recuerden que a los métodos HTTP de los enrutadores se les puede pasar la ruta y luego varias funciones que se llama una a continuación de otra con `next()`, si no se llama a `next()` el _middleware_ corta al cadena:

```javascript
router.get('/', restricted, callbackUser);
router.get('/profile', restricted, callbackProfile);
```

Nuestro proyecto, si hicieramos esto, queda así:

```javascript
// Para /user
router.get('/', restricted, (req, res, next) => {
    console.log('*** session:', req.session);
    res.send('Página de usuario/a: ruta /user');
});

// Para /user/profile.
router.get('/profile', restricted, (req, res, next) => {
    res.send('Página de configuración de usuario/a: ruta /user/profile');
});
```

**Segunda**: Pero como todas las rutas del enrutador de usuario van a ser restringidas podemos utilizar el método `use` a nivel de enrutador y así nos ahorramos tener que agregar una función extra a cada nueva ruta que queramos agregar. Entonces, gracias a la arquitectura de `express` podemos instalar el _callback_ inmediatamente después de declarada la función `restrict`:

```js
function restricted(req, res, next) {
    if (req.session.user) {
        next();
    } else {
        req.session.error = 'Access denied!';
        res.redirect('/login');
    }
}

router.use(restrict);

// ...Luego vienen get / y get /profile que ya estaban...
```

18. Comprobar que todo ande con las redirecciones y los `console.log` que habíamos agregado en `/user` y `/login`. Usar las rutas `/login`, `/signup` para registrarse y `/logout` para salir, luego probar la ruta `/user` estando logueado o no, ver que el navegador muestre las páginas que le dijimos en cada caso y lo que se imprime en la terminal del servidor.
