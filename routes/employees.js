const express = require('express');
const router = express.Router();
const Employee = require('../models/Employee');
const logger = require('../utils/logger');

// GET /employees - Get all employees
router.get('/', async (req, res) => {
  try {
    logger.info('Fetching all employees', { 
      query: req.query,
      ip: req.ip 
    });
    
    const employees = await Employee.getAll();
    logger.info('Successfully fetched all employees', { 
      count: employees.length,
      ip: req.ip 
    });
    
    res.json(employees);
  } catch (err) {
    logger.error('Error fetching all employees', { 
      error: err.message, 
      stack: err.stack,
      ip: req.ip 
    });
    console.error('Database error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// GET /employees/:id - Get employee by ID
router.get('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    logger.warn('Invalid employee ID provided', { 
      id: req.params.id,
      ip: req.ip 
    });
    return res.status(400).json({ error: 'Invalid employee ID' });
  }

  try {
    logger.info('Fetching employee by ID', { 
      employeeId: id,
      ip: req.ip 
    });
    
    const employee = await Employee.getById(id);
    
    if (!employee) {
      logger.warn('Employee not found', { 
        employeeId: id,
        ip: req.ip 
      });
      return res.status(404).json({ error: 'Employee not found' });
    }

    logger.info('Successfully fetched employee', { 
      employeeId: id,
      ip: req.ip 
    });
    
    res.json(employee);
  } catch (err) {
    logger.error('Error fetching employee by ID', { 
      employeeId: id,
      error: err.message, 
      stack: err.stack,
      ip: req.ip 
    });
    console.error('Database error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// POST /employees - Create new employee
router.post('/', async (req, res) => {
  const { name, email, position, salary } = req.body;

  // Validation
  if (!name || !email) {
    logger.warn('Create employee request missing required fields', { 
      missingFields: [!name ? 'name' : null, !email ? 'email' : null].filter(f => f),
      ip: req.ip 
    });
    return res.status(400).json({ 
      error: 'Name and email are required fields' 
    });
  }

  const employeeData = {
    name: name.trim(),
    email: email.trim(),
    position: position ? position.trim() : null,
    salary: salary ? parseFloat(salary) : null
  };

  try {
    logger.info('Creating new employee', { 
      employeeData: { ...employeeData, email: '[HIDDEN]' },
      ip: req.ip 
    });
    
    const newEmployee = await Employee.create(employeeData);
    
    
    if (newEmployee.constructor === Error) {
      logger.warn('Attempt to create employee with existing email', { 
        email: employeeData.email,
        ip: req.ip 
      });
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    logger.info('Successfully created new employee', { 
      employeeId: newEmployee.id,
      email: newEmployee.email,
      ip: req.ip 
    });
    
    res.status(201).json(newEmployee);
  } catch (err) {
    logger.error('Error creating employee', { 
      employeeData: { ...employeeData, email: '[HIDDEN]' },
      error: err.message, 
      stack: err.stack,
      ip: req.ip 
    });
    console.error('Database error:', err);
    
    // Handle duplicate email error (MySQL error code 1062 is ER_DUP_ENTRY)
    if (err.errno === 1062 && err.message.includes('email')) {
      logger.warn('Duplicate email attempt', { 
        email: employeeData.email,
        ip: req.ip 
      });
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

// PUT /employees/:id - Update employee by ID
router.put('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    logger.warn('Invalid employee ID provided for update', { 
      id: req.params.id,
      ip: req.ip 
    });
    return res.status(400).json({ error: 'Invalid employee ID' });
  }

  const { name, email, position, salary } = req.body;

  // Validation
  if (!name || !email) {
    logger.warn('Update employee request missing required fields', { 
      employeeId: id,
      missingFields: [!name ? 'name' : null, !email ? 'email' : null].filter(f => f),
      ip: req.ip 
    });
    return res.status(400).json({ 
      error: 'Name and email are required fields' 
    });
  }

  const employeeData = {
    name: name.trim(),
    email: email.trim(),
    position: position ? position.trim() : null,
    salary: salary ? parseFloat(salary) : null
  };

  try {
    logger.info('Updating employee', { 
      employeeId: id,
      employeeData: { ...employeeData, email: '[HIDDEN]' },
      ip: req.ip 
    });
    
    const updatedEmployee = await Employee.update(id, employeeData);
    
    if (!updatedEmployee) {
      logger.warn('Employee not found for update', { 
        employeeId: id,
        ip: req.ip 
      });
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    if (updatedEmployee.constructor === Error) {
      logger.warn('Attempt to update employee with existing email', { 
        employeeId: id,
        email: employeeData.email,
        ip: req.ip 
      });
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    logger.info('Successfully updated employee', { 
      employeeId: id,
      email: updatedEmployee.email,
      ip: req.ip 
    });
    
    res.json(updatedEmployee);
  } catch (err) {
    logger.error('Error updating employee', { 
      employeeId: id,
      employeeData: { ...employeeData, email: '[HIDDEN]' },
      error: err.message, 
      stack: err.stack,
      ip: req.ip 
    });
    console.error('Database error:', err);
    
    
    if (err.errno === 1062 && err.message.includes('email')) {
      logger.warn('Duplicate email attempt during update', { 
        employeeId: id,
        email: employeeData.email,
        ip: req.ip 
      });
      return res.status(400).json({ error: 'Email already exists' });
    }
    
    res.status(500).json({ error: 'Internal server error' });
  }
});

// DELETE /employees/:id - Delete employee by ID
router.delete('/:id', async (req, res) => {
  const id = parseInt(req.params.id);
  
  if (isNaN(id)) {
    logger.warn('Invalid employee ID provided for deletion', { 
      id: req.params.id,
      ip: req.ip 
    });
    return res.status(400).json({ error: 'Invalid employee ID' });
  }

  try {
    logger.info('Deleting employee', { 
      employeeId: id,
      ip: req.ip 
    });
    
    const result = await Employee.delete(id);
    
    if (!result) {
      logger.warn('Employee not found for deletion', { 
        employeeId: id,
        ip: req.ip 
      });
      return res.status(404).json({ error: 'Employee not found' });
    }
    
    logger.info('Successfully deleted employee', { 
      employeeId: id,
      ip: req.ip 
    });
    
    res.json(result);
  } catch (err) {
    logger.error('Error deleting employee', { 
      employeeId: id,
      error: err.message, 
      stack: err.stack,
      ip: req.ip 
    });
    console.error('Database error:', err);
    res.status(500).json({ error: 'Internal server error' });
  }
});

module.exports = router;