/*
En este enlace hay varias maneras de insertar varios scripts,
pero vamos a usar solo la primera, que es la única que no utiliza
el modelo del objeto ducumento (DOM), que no vamos a ver:
https://p5js.org/examples/instance-mode-instance-container.html
*/


function sketch01(p) {
  /*
  El argumento "p" es la instancia de p5.js. Hay que usar el objeto
  "p" para llamar a todas las funciones y variables de Processing.
  Esto hace que sea más difícil adaptar un sketch que no esté modularizado
  en clases.
  */

  p.setup = function() {
    // Esto es una función anónima, no tiene nombre, se asigna directamente
    // a la propiedad setup de la instancia instacia.
    p.createCanvas(400, 400);
  };

  p.draw = function() {
    // Esto es una función anónima, no tiene nombre, se asigna directamente
    // a la propiedad setup de la instancia instacia.
    p.background(200);
    p.ellipse(p.mouseX, p.mouseY, 100, 100)
  };
}


// En esta sentencia se crea la instancia de la librería p5.js.
new p5(sketch01, 'contenedor-canvas01');
