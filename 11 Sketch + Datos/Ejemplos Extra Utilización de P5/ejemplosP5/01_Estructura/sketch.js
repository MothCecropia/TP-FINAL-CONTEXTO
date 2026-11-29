/*
Sketch que se posiciona en una etiqueta <div>.
*/


function setup() {
  // Declaramos una variable porque vamos a necesitar acceder
  // a un método del objeto devuelto por createCanvas.
  let lienzo = createCanvas(400, 400);
  // Al método parent le pasamos el id de la etiqueta <div> que queramos.
  lienzo.parent('contenedor-canvas');
}

function draw() {
  background(200);
}
