/*
Referencia:
https://p5js.org/reference/#/libraries/p5.sound
*/


// Define dos variables globales con "let" (alcance de bloque).
let bins = 512;
let mic, fft;


function setup() {
  // Crea el objeto lienzo.
  createCanvas(bins, 200);

  // Inicializa la entrada de micrófono.
  mic = new p5.AudioIn();
  // Comienza a capturar.
  mic.start();

  // Inicializa la transformada rápida.
  // Smooth hace que los valores no caigan tan rápido.
  fft = new p5.FFT(0.8, bins);
  // Asigna la salida de mic como señal para la FFT.
  fft.setInput(mic);
}

function draw() {
  background(0);
  stroke(255);

  // El método analyze realiza el análisis FFT al buffer actual
  // del audio y convierte la información temporal en espectral.
  // La interfaz es distinta a la de minim, acá retorna el espectro
  // como un array de valores de amplitud por cada banda (bin).
  let spectrum = fft.analyze();

  for (i = 0; i < spectrum.length; i++)
  {
    strokeWeight(3);
    // Dibuja el espectro. Como el valor de cada banda es relativamente
    // pequeño elegimos a ojo un valor para que se vea bien para multiplicar
    line(i * 4, height, i * 4, height - spectrum[i]);
  }
}
