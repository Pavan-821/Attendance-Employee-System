import mysql from 'mysql2/promise';
import { config } from '../config/config.js';

let pool;

export const createPool = () => {
  if (!pool) {
    pool = mysql.createPool(config.database);
  }
  return pool;
};

export const getConnection = async () => {
  const pool = createPool();
  return await pool.getConnection();
};

export const query = async (sql, params) => {
  const pool = createPool();
  try {
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('Database query error:', error);
    throw error;
  }
};

export default { createPool, getConnection, query };
