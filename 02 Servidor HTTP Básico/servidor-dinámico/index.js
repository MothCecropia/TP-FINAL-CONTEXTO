const http = require('http');
const os = require('os');  // Información del SO del servior.


function home() {
    const num = Math.round(Math.random() * 100);
    return `
        <html>
            <head>
                <meta charset="UTF-8">
            </head>
            <body>
                <h1>Página principal</h1>
                <p>Disfrute de este número al azar: ${num}</p>
            </body>
        </html>
    `
}

function serverInfo() {
    const platform = os.platform();
    const upTime = os.uptime();  // Tiempo en segundos.
    return `
        <html>
            <head>
                <meta charset="UTF-8">
            </head>
            <body>
                <h1>Server Info</h1>
                <p>Plataforma del servidor: ${platform}</p>
                <p>Tiempo desde el último reinicio: ${upTime} seundos.</p>
            </body>
        </html>
    `;
}


const server = http.createServer((req, res) => {
    console.log(req.url);

    if (req.url == '/') {
        const pg = home();
        res.write(pg);
        res.end();
        return
    }

    if (req.url == '/info') {
        const pg = serverInfo();
        res.write(pg);
        res.end();
        return
    }

    res.end();
});


const port = 3000;
server.listen(port);
console.log(`Servidor dinámico en puerto ${port}`);
