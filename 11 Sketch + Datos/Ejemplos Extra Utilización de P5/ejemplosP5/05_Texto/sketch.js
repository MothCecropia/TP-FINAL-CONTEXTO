/*
Sketch que muestra muestra texto.
*/

// Creo un array vacío.
// Ver: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Array
let letras = [];
// Creo un string vacío.
let texto = '';


function setup() {
  // Declaramos una variable porque vamos a necesitar acceder
  // a un método del objeto devuelto por createCanvas.
  let lienzo = createCanvas(600, 400);
  // Al método parent le pasamos el id de la etiqueta <div> que queramos.
  lienzo.parent('contenedor-canvas');

  // Elijo la cantidad de actualizaciones por segundo.
  frameRate(8);

  // Elijo la fuente del texto
  textFont('Monospace')
}

function draw() {
  background(255);

  // Para iterar sobre el array se usa el método forEach al que se le pasa
  // una función anónima. A cada iteración se evalúa esta función pasándosele
  // los valores item (el objeto en el array), index (el índice del objeto
  // en el array) y el array mismo.
  // letras.forEach(function(item, index, array) {
  //   textSize(random(128))
  //   fill(0, 0, 0, random(255))
  //   text(item, random(width), random(height))
  // })
  // O a la manera clásica.
  for(i = 0; i < letras.length; i++) {
    textSize(random(128))
    fill(0, 0, 0, random(255))
    text(letras[i], random(width), random(height))
  }
  textSize(24)
  fill(0)
  text(texto, 0, textSize())
}

function keyPressed() {
  // Para insertar elementos en el array uso el método push (javascript).
  // En la variable global 'key' está el caracter de la tecla presionada.
  if(key == 'Backspace') {
    letras.pop()  // quita el último elemento del array.
    texto = texto.substring(0, texto.length - 1)
  } else if(key == 'Delete') {
    letras = []
    texto = ''
  } else if(key.length > 1) {
      return
  } else {
    letras.push(key)  // agrega un elemento al array.
    texto = texto + key
  }
}
