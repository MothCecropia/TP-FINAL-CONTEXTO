/*
Sketch que muestra un error muy común que pasa con las funciones de p5.js.
Hay que usarlas luego de que esté definidas, eso pasa por debajo, el problema
es en qué momento están definidas.
*/

// print('¿Hola? ¿Se cortó? ¿Hola?')  // No imprime, no tira error ¿?
// let c = color(0);  // Error, la función color no está definida.
let c;


function setup() {
  // Declaramos una variable porque vamos a necesitar acceder
  // a un método del objeto devuelto por createCanvas.
  let lienzo = createCanvas(400, 400);
  // Al método parent le pasamos el id de la etiqueta <div> que queramos.
  lienzo.parent('contenedor-canvas');

  // La función color hay que llamarla dentro de las funciones
  // de p5.js para que esté definida. No se puede llamar desde fuera.
  c = color(0, 255, 0, 127);
  // Lo mismo pasa con la función print, le pertenece a p5.js.
  // Se puede usar console.log('mensaje') que es un objeto del navegador.
  // Importante: en javascript los strings se pueden encadenar con el
  // operador '+' que incluso encadena cualquier otro objeto convirtiéndolo
  // previamente a su representación como string.
  print('c = ' + c);
}

function draw() {
  background(127);
  fill(c);
  rectMode(CENTER);
  rect(width/2, height/2, 100, 100);
}
