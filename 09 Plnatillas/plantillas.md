# Páginas dinámicas

Hasta ahora venimos creando las páginas web de manera estática. Si siguiéramos con esta práctica tendríamos que crear una página distinta según los datos de cada usuario y los distintos diseño de *front end* que quisiéramos aplicar... Para esto están las plantillas solucionan el problema de tener que crear una página para cada combinación de datos de usuarios/items que pueden ser indeterminadas.

La idea básica de las web dinámicas, basadas en plantillas, es que la estructura de cada página web se puede componer programáticamente según los datos de la sesión de usuario y los estilos que se pueden aplicar como temas. Para esto se divide el problema en distintos tipos componentes visuales y lógicos, partes de la página HTML, que muestran distintas cosas según los datos almacenados en el servidor. De esta manera, cada vez que se hace una petición HTTP, el servidor junta estos datos y se los pasa al motor de plantillas para generar las páginas que son las *vistas* en el modelo MVC.

El *framework express* no define un motor de plantillas específico sino una API para que terceras partes puedan crear distintos motores según sus necesidades. Es así que existen varios paquetes con proveen la funcionalidad para trabajar con plantillas como [ejs][ejslink], [pug][puglink], [mustache][mustachelink], etc. Cada motor propone su propia sintaxis y organización pero la API de _express_ siempre es igual. Cuando se instala y configura un sistema de plantillas, el objet `res` de los _middleware_ tiene disponible el método [`render`][renderlink] que se encarga de generar la página HTML y enviarla al cliente.

[ejslink]: https://www.npmjs.com/package/ejs
[puglink]: https://www.npmjs.com/package/pug
[mustachelink]: https://www.npmjs.com/package/mustache
[renderlink]: http://expressjs.com/en/4x/api.html#res.render


# Motor ejs

El motor que vamos a utilizar es **[ejs][ejslink]** que son las siglas de _Embedded JavaScript templates_. Es un motor similar a PHP que no define una sintaxis completamente nueva para la generación de páginas dinámicas sino que utiliza fragmentos (componentes/elementos) de páginas HTML a los que se les puede pasar valores específicos al renderizar. También se pueden construir páginas _importando_ fragmentos HTML como `<nav>`, `<footer>`, `<form>` y demás, predefinidos en otras plantillas.


# Configuración del motor de plantillas

El motor de plantillas elegido se debe configurar cuando se crea la aplicación *express* con el método de configuración de propiedades `set`. Por lo tanto hay que especificar el directorio donde se guardan las plantillas en la propiedad `'views'` de la aplicación y el motor que se va a utilizar en la propiedad `'view engine'`.

```javascript
// Configura cuál es la carpeta que contiene los archivos de las plantillas
app.set('views', './views');
// Configura el motor de plantillas que se va a utilizar, en este caso ejs.
app.set('view engine', 'ejs');
```

Nota: El fragmento de código de arriba va en el script principal `app.js` en la sección que se definen las propiedades de la aplicación como el puerto y los _middleware_ a nivel de aplicación.

Una vez que el motor de plantillas está instalado el objeto `res` tiene disponible el método [render][renderlink] que se encarga de renderizar las páginas HTML según los datos que le pasemos.

```javascript
res.render('user', { name: 'Nombre' }, (err, html) => { res.send(html) });
```

El método `render` recibe tres argumentos, el nombre del archivo plantilla guardado en la carpeta `./views` sin la extensión, un objeto cuyas propiedades son los valores de las variables locales que se les pasan a la plantillas (ver más abajo) y un _callback_ opcional para hacer un posprocesamiento antes de enviar la página generada.


# Plantillas ejs

Las plantillas _ejs_ son archivos con la extensión `.ejs` que se ubican en la carpeta views. Cada archivo contienen fragmentos de páginas HTML a los que se les puede agregar **[etiquetas específicas del motor ejs][ejstagslink]** que por defecto comienzan con la secuencia `<%` y terminan con la secuencia `%>`. Estas etiquetas específicas se pueden utilizar para definir valores dentro de la estructura HTML, generar elementos HTML por medio de código _JavaScript_ o incluir otros fragmentos HTML de otras plantillas u hojas de estilos.

Por ejemplo, el siguiente fragmento de código es una plantilla que define el cuerpo de una página web pero incluye el encabezado y al pie definidos plantillas:

```html
<%- include('header') %>
<h1>
  Title
</h1>
<p>
  My page
</p>
<%- include('footer') %>
```

La primera y última línea del ejemplo de arriba son etiquetas ejs que llaman (incluyen) a otras plantillas que definen los elementos del encabezado y el pie de cada página (ver la sección "Composición de plantillas" más abajo).


# Etiquetas ejs

Las etiquetas `<%` y `%>` que delimitan el código *ejs* pueden tener un carácter más que define distintos comportamientos según la interpretación del código y el texto HTML generado.

## Etiquetas de apertura

La secuencia de caracteres de la etiqueta de apertura define el tipo de contenido ejs. Este puede ser **de script** (_scriptlet_), que contienen código *JavaScript* y se usan para generar elementos programáticamente dentro de la estructura HTML pero no generan código HTML (no generan salida, no renderizan nada), **de valor**, que devuelven el valor de una variable o expresión como código HTML generado, **de comentarios**, o la **secuencia de escape** que devuelve los caracteres literales de las etiquetas.

De script:

- `<%` 'Scriptlet', control de flujo _JavaScript_, no genera código HTML.
- `<%_` 'Whitespace Slurping' Scriptlet, remueve todos los espacios en blanco previos.

De valor:

- `<%=` Devuelve el valor de una variable o expresión como código HTML, escapa los caracteres especiales.
- `<%-` Devuelve el valor de una variable o expresión como código HTML, no escapa los caracteres especiales.

De comentario:

- `<%#` Comentario ejs, no ejecuta código ni genera HTML.

Secuencia de escape:

- `<%%` Devuelve el literal `<%` para el código HTML generado.

## Etiquetas de cierre

Las secuencias de cierre simplemente cierran las etiquetas ejs pero pueden variar según remuevan caracteres en blanco o nuevas líneas del código HTML generado:

- `%>` Final simple, no hace nada especial, solo cierra la etiqueta ejs.
- `-%>` Remueve las nuevas líneas alrededor de la etiqueta.
- `_%>` Remueve los espacios en blanco alrededor la etiqueta.

Y también está la secuencia de escape para la secuencia de caracteres de la etiqueta de cierre:

- `%%>` Devuelve el literal `%>` como parte del código HTML generado.

> Nota: Es importante entender que la secuencia de caracteres de apertura es la que define qué código de programación se puede poner para generar el archivo HTML, este puede ser de estructuras de control o de valores. Ahora vamos a ver la diferencia. Las reglas sintácticas están definidas en la [documentación][ejssyntaxlink].

> Nota: Dentro de las plantillas, la indentación, los espacios y las nuevas líneas cuentan en la generación del código HTML, por eso existen varias etiquetas de cierre que los remueven.

[ejstagslink]: https://github.com/mde/ejs#tags
[ejssyntaxlink]: https://github.com/mde/ejs/blob/main/docs/syntax.md


# Etiquetas de script (Scriptlet)

Se usan para generar código HTML con JavaScript intercalado dentro de la plantilla, por ejemplo:

```html
<% for(let i = 0; i < 5; i++) { -%>
    <p>El valor de i es <%= i %></p>
<% } %>
```

- La primera línea del ejemplo es una etiqueta de script ejs que contiene el inicio de un ciclo for.
- La segunda línea es una elemento <p> de HTML que contiene una etiqueta de valor para generar el texto del párrafo.
- La tercera línea es una etiqueta de script que cierra el ciclo for.

Esto genera el siguiente código HTML:

```html
    <p>El valor de i es 0</p>
    <p>El valor de i es 1</p>
    <p>El valor de i es 2</p>
    <p>El valor de i es 3</p>
    <p>El valor de i es 4</p>
```

Para poder visualizar mejor el ejemplo de arriba, les doy el código JavaScript equivalente. Es interesante ver cómo se invierten las cosas según estemos escribiendo en ejs o js, y es importante ver que el código js queda repartido entre distintas etiquetas (y tienen que ser consistente y estar bien escrito, de lo contrario falla).

```javascript
for(let i = 0; i < 5; i++) {  // Esta línea va dentro de una etiqueta script ejs
    `<p>El valor de i es ${i}</p>`  // El reemplazo ${i} es la etiqueta valor de ejs
}  // Esta línea va dentro de una etiqueta script ejs
```

Como las etiquetas de script interpretan código JavaScript, si definimos variables en una de ellas podemos utilizarla en otra luego, por ejemplo la variable `let i` del ciclo `for` la utilizamos para generar el texto de los párrafos HTML con la etiqueta posterior que la referencia `<%= i %>`.

Estas variables también se le pueden pasar a la plantillas cuando llamamos al método `render` con el objeto que las define. Por ejemplo, si desde render en JavaScript escribimos:

```javascript
router.get('/', (req, res, next) => {
    res.render('plantilla', { nombre: 'mi nombre' });
});
```

vamos a tener disponible la variable `nombre` como variable local en plantilla:

```html
<% for(let i = 0; i < 5; i++) { -%>
    <p>Repito <%= nombre %> <%= i + 1 %> vez/veces</p>
<% } %>
```

Esto va a generar el siguiente código HTML:

```html
    <p>Repito mi nombre 1 vez/veces</p>
    <p>Repito mi nombre 2 vez/veces</p>
    <p>Repito mi nombre 3 vez/veces</p>
    <p>Repito mi nombre 4 vez/veces</p>
    <p>Repito mi nombre 5 vez/veces</p>
```


# Composición de plantillas

Para importar una plantilla dentro de otra se usa la función `include` con el nombre de la plantilla como en JavaScript pero dentro de una etiqueta ejs:

```html
<%- include('antes') %>
    <h1>Contenido de esta plantilla</h1>
<%- include('después') %>
```

> Nota: El _path_ de las sub-plantillas agregadas con `include('nombre')` es relativo al archivo de `ejs` desde el cuál se agregan.

De esta manera se incluye el código generado en las plantillas `antes.ejs` y `después.ejs`. Si estas sub-plantillas tuvieran variables locales, siempre se les deben pasar desde la función `render` de JavaScript que utiliza la plantilla principal.

Por ejemplo, a una plantilla `'plantilla'` desde JavaScript le pasamos las variables `title` y `value`, con el objeto que espera el segundo argumento. La variable `title` puede ser utilizada por la sub-plantilla `header` del ejemplo de arriba y la variable `value` por la plantilla con que se llama a `render` (`'plantilla'`).

```javascript
router.get('/', (req, res, next) => {
    res.render('plantilla', { title: 'Título de la página', value: '123' });
});
```

De esta manera, dentro de la plantilla y las sub-plantillas que utilice por defecto van a estar definidas las variables que se le pasen a `render`. Si la variable `title` se utiliza en una sub-plantilla y no se le pasa desde la función de arriba _ejs_ va a tirar error por variable no definida.

**Importante:** Para incluir plantillas dentro de plantillas usamos la etiqueta ejs de apertura `<%-` que _no escapa_ los caracteres especiales de la cadena que devuelva la expresión `include` porque ya tiene que estar devolviendo código HTML válido para incrustar en esta nueva plantilla. Pero para incluir un valor único que ya viene dado de JavaScript usamos la etiqueta `<%=` que _escapa_ los caracteres especiales que pudiera tener para generar el código HTML correctamente. Por esto existen las dos variantes.
