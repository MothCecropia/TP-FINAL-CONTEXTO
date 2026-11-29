/*
Este archivo es igual a sketch01, pero la idea es que pueda ser otro.
*/


function sketch02(p) {

  p.setup = function() {
    p.createCanvas(400, 400);
  };

  p.draw = function() {
    p.background(200);
    p.ellipse(p.mouseX, p.mouseY, 100, 100)
  };

}


new p5(sketch02, 'contenedor-canvas02');
