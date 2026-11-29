/*
Sketch que muestra como cargar imágenes.
Se muestran también las funciones especiales que manejan eventos al final.
*/

// Declaro la variable que voy a usar entre distintas funciones de p5.js.
// Nota: No existe PImage, existe p5.Image que no se usa directamente,
// se usa la función createImage que devuelve p5.Image en cambio.
// Ver: https://p5js.org/reference/#group-Image
let img;

// Esta es una función llamada por p5.js para inicializar los recursos,
// se llama antes que setup, no existe en Processing clásico.
function preload() {
  // Cargamos la imagen que tenemos guardada en el servidor en la carpeta assets.
  img = loadImage('assets/tux.png');
}

function setup() {
  // Declaramos una variable porque vamos a necesitar acceder
  // a un método del objeto devuelto por createCanvas.
  let lienzo = createCanvas(400, 400);
  // Al método parent le pasamos el id de la etiqueta <div> que queramos.
  lienzo.parent('contenedor-canvas');
}

function draw() {
  background(127);
  imageMode(CENTER);
  // Renderiza la imagen con la función image como en Processing.
  // image(img, x, y, [width], [height])
  image(img, width / 2, height / 2, img.width, img.height);
  // Escala.
  // image(img, width / 2, height / 2, 50, 50);
}

/*
En p5.js existen las funciones mouseClicked, keyPressed, etc., pero se
suelen hacer, tal vez, scripts más pequeños que usan las variables globales,
por ejemplo, mouseX, keyIsPressed, mouseButton, doubleClicked etc.
Sin embargo, recuerden que para determinados usos es necesario saber
cuándo se creó un evento y guardar el estado en una variable como en Processing.
Estas funciones en p5.js no reciben ningún objeto event como argumento.
https://p5js.org/reference/#group-Events
*/

function mouseClicked() {
  print('¿Clic del ratón?')
}

function doubleClicked() {
  print('¿A caso hizo doble clic?')
}

function keyPressed() {
  print('¿Se presionó una tecla?')
}
