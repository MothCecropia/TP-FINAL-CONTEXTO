/*
Referencia:
https://p5js.org/reference/#/libraries/p5.sound

Este es un ejemplo de la documentación que muestra la diferencia entre lo
que era AudioClip ('restart') y AudioFile ('sustain') en minim, como modos
de acción distintos la hacer play() en el archivo.
El modo 'restart' vuelve a disparar el sonido.
El modo 'restart' detiene y vuelve a iniciar la reproducción.
*/


// Define la variable para el archivo de audio.
let mySound;

function preload(){
  // Carga de antemano el archivo de audio, antes de hacer setup.
  // Lo tiene que ir a buscar al servidor y cargar en el navegador.
  // mySound = loadSound('assets/campa.mp3');
  mySound = loadSound('assets/embo.mp3');
  // mySound.playMode('sustain');
}

function setup() {
  // Guarda lo que retorna createCanvas porque luego tiene
  // que llamar un método sobre ese objeto.
  let cnv = createCanvas(100, 100);
  // Acá pasa algo distinto que en processing. La funciones mousePressed
  // y relacionadas, le pertenecen al lienzo, por eso hay que pasarle una
  // función al método mousePressed que es la que va a encargarse de
  // procesar los eventos. La función canvasPressed se define abajo, como
  // si fuese directamente mousePressed.
  cnv.mousePressed(canvasPressed);

  // Dibuja dos rectángulos para usar como botones, uno para
  // la mitad superior y otro para la inferior.
  noFill();
  rect(0, height/2, width - 1, height/2 - 1);
  rect(0, 0, width - 1, height/2);

  // Y les agrega texto encima como si fuera una etiqueta.
  textAlign(CENTER, CENTER);
  fill(20);
  text('restart', width/2, 1 * height/4);
  text('sustain', width/2, 3 * height/4);
}

function canvasPressed() {
  // Calcula si el click está en la mitad de arriba o abajo del canvas
  // y cambia en modo en que actúa el método play.
  if (mouseX < height/2) {
    mySound.playMode('restart');
  } else {
    mySound.playMode('sustain');
  }
  mySound.play();
}
