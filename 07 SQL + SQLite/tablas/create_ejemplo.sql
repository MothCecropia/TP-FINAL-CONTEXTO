-- Este archivo no se usa, es para demostración.
-- Si no existe, crea la tabla de ejemplos de la clase.

CREATE TABLE IF NOT EXISTS personas
(
    id int,  -- Luego vamos a usar rowid como id único autoincremental.
    nombre varchar(255),
    apellido varchar(255),
    direccion varchar(255),
    ciudad varchar(255)
)
