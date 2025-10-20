# Tarea m7-ae4-individual

El propósito de esta actividad es que el alumno aplique el control de transacciones en PostgreSQL desde un programa en Node.js usando el paquete `pg`, entendiendo cómo y cuándo usar `BEGIN`, `COMMIT` y `ROLLBACK`, así como los principios de integridad, atomicidad y manejo de errores.

## Instrucciones

1. Clona el repositorio
2. Instala las dependencias con `npm install`.
3. Crea un archivo `.env` en la raíz del proyecto con las siguientes variables de entorno:
   
   ```
   DB_USER=tu_usuario
   DB_PASSWORD=tu_contraseña
   DB_HOST=localhost
   DB_PORT=5432
   DB_NAME=tienda_online
   ```

  Reemplaza `tu_usuario` y `tu_contraseña` con las credenciales de tu base de datos PostgreSQL.

4. Crea una base de datos PostgreSQL. El archivo `script.sql` contiene el script para crear la base de datos `tienda_online` y las tablas, así como algunos inserts de ejemplo. Puedes copiar su contenido y pegarlo en tu consola de PostgreSQL para ejecutarlo.

5. Inicia el programa con `npm run dev`.

6. El programa realizará una serie de operaciones de inserción en las tablas `productos` y `ordenes` dentro de una transacción. Si todas las operaciones son exitosas, se hará un `COMMIT`. Si alguna falla, se hará un `ROLLBACK`.