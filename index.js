const pool = require('./db/pool');

async function crearOrden(nombreCliente, productos) {
  const client = await pool.connect();

  try {
    console.log(`--- Iniciando transacción para ${nombreCliente} ---`);
    await client.query('BEGIN');

    // Para crear cliente
    const insertClienteText = 'INSERT INTO clientes(nombre) VALUES($1) RETURNING id';
    const resCliente = await client.query(insertClienteText, [nombreCliente]);
    const clienteId = resCliente.rows[0].id;
    console.log(`Cliente creado con ID: ${clienteId}`);

    // Para crear el pedido
    const insertPedidoText = 'INSERT INTO ordenes(cliente_id) VALUES($1) RETURNING id';
    const resPedido = await client.query(insertPedidoText, [clienteId]);
    const pedidoId = resPedido.rows[0].id;
    console.log(`Pedido creado con ID: ${pedidoId}`);

    // Actualizar inventario
    const insertPedidoProductoText = 'INSERT INTO detalles_orden(orden_id, producto_id, cantidad) VALUES($1, $2, $3)';
    const updateInventarioText = 'UPDATE productos SET inventario = inventario - $1 WHERE id = $2';

    for (const p of productos) {
      const { id: productoId, cantidad } = p;

      // Se intenta descontar del inventario si hay suficiente stock
      const resUpdateInventario = await client.query(updateInventarioText, [cantidad, productoId]);

      // Si no existe el producto o no hay suficiente inventario, se lanza un error
      if (resUpdateInventario.rowCount === 0) {
        throw new Error(`No hay suficiente inventario para el producto ID: ${productoId}`);
      }

      // Registrar el producto en la orden
      await client.query(insertPedidoProductoText, [pedidoId, productoId, cantidad]);
      console.log(`Producto ID: ${productoId} agregado a la orden con cantidad: ${cantidad}`);
    }

    // Si lo anterior fue un éxito
    await client.query('COMMIT');
    console.log(`--- Transacción completada exitosamente para ${nombreCliente} ---`);
    return { exito: true, pedidoId };
  } catch (error) {
    // En caso de error, se realiza un rollback
    try {
      await client.query('ROLLBACK');
      console.error(`--- Transacción revertida para ${nombreCliente} debido a error: ${error.message}`);
    } catch (rbError) {
      // Puede llegar a ocurrir un error al hacer rollback
      console.error(`--- Error al revertir la transacción: ${rbError.message}`);
    }
    return { exito: false, error: error.message };
  } finally {
    // Liberar el cliente
    client.release();
    console.log(`--- Client liberado`);
  }
}

async function main() {
  try {
    // CASO 1: Transacción exitosa
    const resultado1 = await crearOrden('Juan Perez', [
      { id: 1, cantidad: 2 },
      { id: 2, cantidad: 1 },
    ]);
    
    if (resultado1.exito) {
      console.log(`--- Orden creada exitosamente con ID: ${resultado1.pedidoId}`);
    } else {
      console.error(`--- Error al crear la orden: ${resultado1.error}`);
    }

    // CASO 2: Transacción con error (insuficiente inventario)
    const resultado2 = await crearOrden('Maria Gomez', [
      { id: 1, cantidad: 1000 }, // Asumiendo que no hay suficiente inventario
      { id: 3, cantidad: 1 },
    ]);

    if (resultado2.exito) {
      console.log(`--- Orden creada exitosamente con ID: ${resultado2.pedidoId}`);
    } else {
      console.error(`--- Error al crear la orden: ${resultado2.error}`);
    }
  } catch (error) {
    console.error(`--- Error inesperado en main: ${error.message}`);
  } finally {
    // Cerrar el pool de conexiones al finalizar
    await pool.end();
    console.log('--- Pool de conexiones cerrado');
  }
}

main();