const express = require('express');
const path = require('path');
const router = express.Router();

/**
 * En app.js se insertan estas rutas en '/users'
 * con la expresión:
 *
 * app.use("/users", userRouter);
 *
 * Las rutas desde este archivo son relativas a
 * '/user', por lo tanto, '/' en este archivo
 * es '/user' en el servidor y '/profile' en este
 * archivo es '/user/profile' en el servidor.
 */

const PATH = path.join(__dirname, '../views'); 

/**
 * Página principal de usuario/a.
 */

router.get('/', (req, res, next) => {
    res.sendFile('user.html', { root: PATH });
    // MISMO
});


/**
 * Página de perfil de usuario/a.
 */

router.get('/profile', (req, res, next) => {
    res.sendFile('profile.html', { root: PATH });
});


module.exports = router;
