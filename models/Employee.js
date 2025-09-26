const db = require('../config/db');

const Employee = {
  // Get all employees
  getAll: async () => {
    const query = 'SELECT * FROM employees ORDER BY created_at DESC';
    const [rows] = await db.query(query);
    return rows;
  },

  // Get employee by ID
  getById: async (id) => {
    const query = 'SELECT * FROM employees WHERE id = ?';
    const [rows] = await db.query(query, [id]);
    return rows[0];
  },

  // Create new employee
  create: async (employeeData) => {
    const { name, email, position, salary } = employeeData;
    const query = 'INSERT INTO employees (name, email, position, salary) VALUES (?, ?, ?, ?)';
    const [result] = await db.query(query, [name, email, position, salary]);
    return { id: result.insertId, ...employeeData };
  },

  // Update employee by ID
  update: async (id, employeeData) => {
    const { name, email, position, salary } = employeeData;
    const query = 'UPDATE employees SET name=?, email=?, position=?, salary=? WHERE id=?';
    const [result] = await db.query(query, [name, email, position, salary, id]);
    if (result.affectedRows === 0) {
      return null;
    }
    return { id, ...employeeData };
  },

  // Delete employee by ID
  delete: async (id) => {
    const query = 'DELETE FROM employees WHERE id = ?';
    const [result] = await db.query(query, [id]);
    if (result.affectedRows === 0) {
      return null;
    }
    return { message: 'Employee deleted successfully' };
  }
};

module.exports = Employee;