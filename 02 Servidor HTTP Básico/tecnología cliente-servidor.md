<!-- NOTA: Resumen de clase vieja (2024) como apunte generado con asistencia de Gemini. -->

# Arquitectura Cliente-Servidor y Páginas Dinámicas

Toda interacción en la web moderna se fundamenta en el modelo cliente-servidor. En esta arquitectura, el **cliente** (generalmente un navegador web o "user-agent") solicita recursos, y el **servidor** (una computadora remota) responde proveyendo dichos recursos.

En cuanto a los recursos solicitados, cuando son páginas HTML, existen dos paradigmas principales según las páginas sean recursos preexistentes, **contenido estático**, o generados según el contexto, **contenido dinámico**.

## Páginas Estáticas

El modelo más simple de entrega de contenido es el estático. Análogo a la distribución de un documento impreso, una página web estática existe en el servidor como un archivo completo y predefinido, principalmente en formato HTML.

### Petición Estática

La interacción es directa y consta de los siguientes pasos:

1.  **Solicitud del Cliente:** El navegador realiza una petición de un recurso específico a través de su URL.
2.  **Localización en el Servidor:** El servidor recibe la petición, localiza el archivo HTML correspondiente.
3.  **Respuesta del Servidor:** El archivo es enviado al cliente en su forma original, sin sufrir ninguna modificación o procesamiento.
4.  **Renderización en el Cliente:** El navegador interpreta el documento HTML y sus recursos asociados (CSS para estilos, imágenes) y los presenta al usuario.

### Limitaciones

Este modelo se caracteriza por su **eficiencia, velocidad y seguridad**. Al no requerir procesamiento en el servidor, la latencia es mínima y la superficie de ataque a vulnerabilidades es reducida.

Sin embargo, su principal limitación es la **poca flexibilidad**. El contenido es idéntico para todos los usuarios y cualquier modificación, por mínima que sea, exige la edición manual del archivo fuente y su posterior despliegue en el servidor. Este enfoque resulta insostenible para sitios que requieren interacción del usuario, personalización o actualizaciones frecuentes de contenido, ya que carece de mecanismos para gestionar datos que cambian con el tiempo.

## Páginas Dinámicas

Como solución a las limitaciones del modelo estático, surge la generación de contenido dinámico. En este paradigma, la página solicitada no existe como un archivo pre-construido. En su lugar, se ensambla en el servidor en el momento preciso de la petición, resultando en un documento a medida. El contenido se genera a demanda.

### Petición Dinámica

Este proceso introduce etapas de cómputo del lado del servidor:

1. **Solicitud del Cliente:** El navegador realiza una petición que puede incluir parámetros específicos (datos de un formulario, identificador de usuario, etc.).
2. **Interpretación y Ejecución:** El servidor identifica que la solicitud corresponde a un recurso dinámico y delega la tarea a un motor de aplicación. Este motor ejecuta un programa o *script* escrito en un lenguaje del lado del servidor.
3. **Procesamiento de Datos:** El programa realiza las operaciones necesarias para construir la respuesta. Típicamente, esto implica consultar y/o manipular datos almacenados en una **base de datos**.
4. **Ensamblaje de la Respuesta:** Con los datos obtenidos, el *script* genera un documento HTML como salida. Este documento es único para la petición recibida.
5. **Respuesta y Renderización:** El servidor envía este HTML recién generado al cliente, que lo renderiza de la misma forma que un documento estático.

### Ventajas

La principal ventaja de este modelo es su **flexibilidad e interactividad**. Permite crear experiencias personalizadas, gestionar cuentas de usuario, procesar transacciones de comercio electrónico y manejar grandes volúmenes de contenido de manera centralizada a través de la base de datos. Las actualizaciones de contenido se realizan sobre los datos, no sobre la estructura de los archivos.

## Tecnologías Utilizadas

Según su función en la arquitectura cliente-servidor y la generación de páginas dinámicas o estáticas se suelen aplicar distintsa tecnologías.

- **Tecnologías de Presentación (Lado del Cliente):**
    - **HTML (HyperText Markup Language):** Define la estructura semántica y el contenido de todas las páginas web, tanto estáticas como dinámicas. Es el producto final que siempre recibe el navegador.
    - **CSS (Cascading Style Sheets):** Se encarga de la presentación visual y el estilo. Actúa sobre el documento HTML para definir su apariencia.

- **Tecnologías de Interacción (Lado del Cliente):**
    - **JavaScript:** Es un lenguaje de programación que se ejecuta en el navegador. En un sitio estático, puede añadir animaciones o interactividad simple. En un sitio dinámico, se vuelve fundamental para validar formularios, comunicarse asincrónicamente con el servidor (AJAX/Fetch API) y crear interfaces de usuario ricas y complejas, mejorando la experiencia sobre el HTML generado dinámicamente.

- **Tecnologías de Procesamiento (Lado del Servidor):**
    - **Lenguajes de Servidor (PHP, Python, Ruby, Java, etc.):** Son los responsables de ejecutar la los procesos del lado del servidor, procesar los datos y generar las páginas HTML en el modelo dinámico. Estas tecnologías son invisibles para el cliente.
    - **Bases de Datos:** Son los sistemas donde reside la información (datos de usuarios, productos, artículos). SQL (Structured Query Language) es el lenguaje estándar para que el servidor se comuniquen con estas bases de datos para leer, escribir, modificar o eliminar información.(Structured Query Language).

## Trabajo a realizar en las próximas clases

- Para el desarrollo de esta segunda mitad del año trabajaremos la arquitectura cliente-servidor de manera muy simple para generar páginas dinámicas.
- La idea entonces es poder crear un servidor local (en nuestra computadora) que trabaje con Node.js y las librerías CommonJS.
- Para eso trabajaremos con distintas herramientas que permiten crear aplicaciones simples del lado del servidor.
- Este tipo de servidores locales, de **desarrollo**, sirven para trabajar sobre un proyecto que luego podría ser desplegado en un servidor remoto, de **producción**.
- Durante esta etapa vamos a ver, de manera simplificada, todos las etapas necesarias para crear sitios web.