**Explicar testsqlite3/db.js**

# Creando tablas con better-sqlite3

Los ejemplos de la carpeta `tablas` los voy a ir mostrando y explicando secuencialmente en la clase utilizando el archivo `app.js`. Son tres ejemplos (`app1` hasta `app3`) en los que se va explicando SQL y la API de `better-sqlite3`. La teoría está los comentarios del código.

Si no los hicieron en clase, los archivo `app<num>.js` son scripts con ejemplos de la lógica de la base de datos para hacer pruebas, luego en otros proyectos la vamos a poner en scripts a parte. Para evaluar los ejemplos se puede ejecutar el comando `node` en vez de `npm`:

```bash
node app3.js
```

Pero tengan en cuenta que les va a imprimir todo junto. Son para ir probando las cosas de a una. En muchos casos los ejemplos dependen del estado del código de más arriba.

En clase: crear un carpeta llamada `tablas` para el proyecto en el escritorio y seguir los pasos de la sección de arriba hasta la instalación de `better-sqlite3`.
