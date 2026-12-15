import pool from './config/db.js'
try {
    // For pool initialization, see above
    const [rows, fields] = await pool.query('SELECT order_id,branch_id,amount FROM orders');
    // Connection is automatically released when query resolves
    console.log(rows, fields)
} catch (err) {
    console.log(err);
}

