/**
 * Sección de imports.
 */
const express = require('express');


/**
 * Sección de creación y configuración del servidor
 */

// Se crea el objeto servidor.
const app = express();

// Configuramos el puerto del servidor.
app.set('port', 3000);
// Le decimos que escuche en el puerto que guardamos en port.
app.listen(app.get('port'));
// Imprimimos el mensaje en la consola
console.log(`Server running on port ${app.get('port')}`);

// Configuración del servidor express para que procese los
// datos que se envíen con POST y para que disponibles desde
// el objeto req.body de los enrutadores. Procesa el cuerpo
// de las peticiones POST.
//
// Parceo del formulario utilizando la codificación
// application/x-www-form-urlencoded para los datos.
app.use(express.urlencoded({ extended: true }));


// LOG DE LAS REQUESTS PARA DEMOSTRACIÓN.
app.use((req, res, next) => {
    console.log(req.method);
    console.log(req.originalUrl);
    console.log(req.httpVersion);
    let dict = {};
    req.rawHeaders.forEach((item, index) => {
        if(index % 2 === 0) {
            dict[item] = req.rawHeaders[index + 1];
        }
    });
    console.log(dict);
    console.log(req.body);
    next();
});


/**
 * Sección de handlers get y post
 */

app.get('/', (req, res) => {
    res.sendFile('./views/index.html', { root: __dirname });
});

app.get('/about', (req, res) => {
    res.sendFile('./views/about.html', { root: __dirname });
});

app.get('/user', (req, res) => {
    res.sendFile('./views/user.html', { root: __dirname });
});

app.post('/user', (req, res) => {
    console.log('*** POST /user');
    const username = req.body.usernameData;
    const password = req.body.passwordData;
    console.log('usernameData:', username, 'passwordData:', password);
    res.sendFile('./views/user.html', {root: __dirname});
});
