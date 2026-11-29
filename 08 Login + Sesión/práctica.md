# Trabajo práctico

1. En `/routes/index.js`, agregar un _middleware_ (similar a como hicimos con `restricted` arriba) pero **solo** para los métodos get y post de las rutas `/login` y `/signup` que redireccione a la página de usuario si se quiere acceder cuando el usuario está logueado.

Para esto solo necesitamos una función que compruebe si la propiedad `user` del objeto `req.session` está definida. Si está definida redireccionamos a la ruta `/user `, de lo contrario se llama a la función `next()` para que continúe la cadena de _middlewares_. Ayuda: Esta función no se puede instalar con `use`, hay que utilizar la opción primera del punto 17.

2. En `/logout` se podría agregar una comprobación también si no hay usuario/a logueado/a y redireccionar. Por seguridad siempre hay que contemplar que alguien puede tipear cualquier dirección en el servidor y las rutas deben estar protegidas, pero no vamos a hacer hincapié en esto salvo que sea necesario. **Otra solución puede ser pasar la ruta `/logout` con su _callback_ a `/user/logout`** ya que el _middleware_ `restricted` de ese enrutador siempre comprueba que el usuario esté logueado.

3. Comprobar que todas las rutas funcionen con todos los métodos como corresponde tanto con el/la usuario/a logueado/da como no logueado/da.

```
/
/about
/login (con get y post)
/signup (con get y post)
/user
/user/profile
/user/logout (para desloguear)
```

4. Borrar el archivo de la base de datos (`user.db`) para volver a empezar las pruebas de cero. Ver la consola del servidor y comprobar que todos los `console.log` funcionen correctamente a cada paso a cada petición para cada dirección (home, about, signup, login, user). Luego volver a comentar los `console.log` para que no quede la terminal llena de mensajes. Estos logs los creamos solo para ver cosas y comprobar que cada ruta ande, si algo falla los volvemos a poner de a uno según la ruta que queramos ver.
