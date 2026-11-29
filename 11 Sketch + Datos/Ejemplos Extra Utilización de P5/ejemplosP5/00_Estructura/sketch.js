/*
La estructura de los sketch en p5.js es casi idéntica a la de Processing salvo
por las variaciones que impone el cambio de lenguaje a JavasScript.
*/

// let hola = "hola, si..."  // variable de prueba para mostrar la consola.

// La función setup de Processing.

function setup() {
  // Crea dinámicamente el elemento necesario para mostrar el sketch en la
  // página web. No lo vemos en el código html, por defecto lo hace luego de
  // la etiqueta <main>.
  createCanvas(720, 400);
  frameRate(30)
}


// La función draw de Processing.

function draw() {
  background(200);

  fill(150);
  stroke(0);

  strokeWeight(10);
  // strokeWidth(5);  // Cometer un error e ir a la consola del navegador.
  // console.log(hola);

  // Mapea las coordenadas del dispositivo al area del sketch.
  // ellipse(width / 2, height / 2, 100, 100);
  ellipse(mouseX, mouseY, 100, 100);
}
