const express = require('express');
const path = require('path');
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
    // USAR UNA CONSTANTE...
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
    // Recibir y procesa los datos del formulario, redirecciona al logueo.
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
    // Procesamiento del logueo y redireccionamiento a la página de usuario.
    res.redirect('/user');
});


/**
 * Logout
 */

router.get('/logout', (req, res, next) => {
    // Enpoint de cierre de sesión, redirecciona a home.
    res.redirect('/');
});


module.exports = router;
