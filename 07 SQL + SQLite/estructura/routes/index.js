const express = require('express');
const path = require('path');
const db = require('../database/db.js');

const router = express.Router();


/**
 * En app.js se insertan estas rutas en '/'
 * con la expresión:
 *
 * app.use("/", indexRouter);
 *
 * En este caso, las rutas de este archivo son
 * relativas a la ruta raíz, ver el caso de users.js
 * que es distinto.
 */

const PATH = path.join(__dirname, '../views'); 

router.get('/', (req, res, next) => {
    // Página principal del sitio.
    res.sendFile('index.html', { root: PATH });
});


/**
 * About
 */

router.get('/about', (req, res, next) => {
    // Información sobre el sitio.
    res.sendFile('about.html', { root: PATH });
});


/**
 * Signup
 */

router.get('/signup', (req, res, next) => {
    // Enviar el formulario.
    res.sendFile('signup.html', { root: PATH });
});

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


/**
 * Login
 */

router.get('/login', (req, res, next) => {
    // Página de logueo.
    res.sendFile('login.html', { root: PATH });
});

router.post('/login', (req, res, next) => {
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


/**
 * Logout
 */

router.get('/logout', (req, res, next) => {
    // Enpoint de cierre de sesión, redirecciona a home.
    res.redirect('/');
});


module.exports = router;
