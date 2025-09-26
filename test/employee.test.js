const request = require('supertest');
const app = require('../server');
const Employee = require('../models/Employee');

// Mock the Employee model functions for testing
jest.mock('../models/Employee');

describe('Employee API', () => {
  afterEach(() => {
    jest.clearAllMocks();
  });

  // Test GET /employees
  describe('GET /employees', () => {
    it('should return all employees', async () => {
      const mockEmployees = [
        { id: 1, name: 'John Doe', email: 'john@example.com', position: 'Engineer', salary: 75000 }
      ];
      
      Employee.getAll = jest.fn().mockResolvedValue(mockEmployees);
      
      const response = await request(app)
        .get('/employees')
        .expect(200)
        .expect('Content-Type', /json/);
        
      expect(response.body).toEqual(mockEmployees);
    });

    it('should handle database errors', async () => {
      Employee.getAll = jest.fn().mockRejectedValue(new Error('DB error'));
      
      await request(app)
        .get('/employees')
        .expect(500)
        .expect('Content-Type', /json/)
        .expect({ error: 'Internal server error' });
    });
  });

  // Test GET /employees/:id
  describe('GET /employees/:id', () => {
    it('should return employee by ID', async () => {
      const mockEmployee = { id: 1, name: 'John Doe', email: 'john@example.com', position: 'Engineer', salary: 75000 };
      
      Employee.getById = jest.fn().mockResolvedValue(mockEmployee);
      
      const response = await request(app)
        .get('/employees/1')
        .expect(200)
        .expect('Content-Type', /json/);
        
      expect(response.body).toEqual(mockEmployee);
    });

    it('should return 404 for non-existent employee', async () => {
      Employee.getById = jest.fn().mockResolvedValue(null);
      
      await request(app)
        .get('/employees/999')
        .expect(404)
        .expect('Content-Type', /json/)
        .expect({ error: 'Employee not found' });
    });

    it('should return 400 for invalid ID', async () => {
      await request(app)
        .get('/employees/invalid')
        .expect(400)
        .expect('Content-Type', /json/)
        .expect({ error: 'Invalid employee ID' });
    });
  });

  // Test POST /employees
  describe('POST /employees', () => {
    it('should create a new employee', async () => {
      const newEmployee = {
        name: 'Jane Smith',
        email: 'jane@example.com',
        position: 'Manager',
        salary: 85000
      };
      
      const createdEmployee = {
        id: 1,
        ...newEmployee
      };
      
      Employee.create = jest.fn().mockResolvedValue(createdEmployee);
      
      const response = await request(app)
        .post('/employees')
        .send(newEmployee)
        .expect(201)
        .expect('Content-Type', /json/);
        
      expect(response.body).toEqual(createdEmployee);
    });

    it('should return 400 for missing required fields', async () => {
      await request(app)
        .post('/employees')
        .send({ name: 'Jane Smith' }) // Missing email
        .expect(400)
        .expect('Content-Type', /json/)
        .expect({ error: 'Name and email are required fields' });
    });
  });

  // Test PUT /employees/:id
  describe('PUT /employees/:id', () => {
    it('should update an employee', async () => {
      const updatedEmployee = {
        id: 1,
        name: 'Jane Smith Updated',
        email: 'jane.updated@example.com',
        position: 'Senior Manager',
        salary: 90000
      };
      
      Employee.update = jest.fn().mockResolvedValue(updatedEmployee);
      
      const response = await request(app)
        .put('/employees/1')
        .send(updatedEmployee)
        .expect(200)
        .expect('Content-Type', /json/);
        
      expect(response.body).toEqual(updatedEmployee);
    });

    it('should return 400 for invalid ID', async () => {
      await request(app)
        .put('/employees/invalid')
        .send({
          name: 'Jane Smith Updated',
          email: 'jane.updated@example.com',
          position: 'Senior Manager',
          salary: 90000
        })
        .expect(400)
        .expect('Content-Type', /json/)
        .expect({ error: 'Invalid employee ID' });
    });

    it('should return 400 for missing required fields', async () => {
      await request(app)
        .put('/employees/1')
        .send({ name: 'Jane Smith Updated' }) // Missing email
        .expect(400)
        .expect('Content-Type', /json/)
        .expect({ error: 'Name and email are required fields' });
    });
  });

  // Test DELETE /employees/:id
  describe('DELETE /employees/:id', () => {
    it('should delete an employee', async () => {
      const deleteResult = { message: 'Employee deleted successfully' };
      Employee.delete = jest.fn().mockResolvedValue(deleteResult);
      
      await request(app)
        .delete('/employees/1')
        .expect(200)
        .expect('Content-Type', /json/)
        .expect(deleteResult);
    });

    it('should return 404 for non-existent employee', async () => {
      Employee.delete = jest.fn().mockResolvedValue(null);
      
      await request(app)
        .delete('/employees/999')
        .expect(404)
        .expect('Content-Type', /json/)
        .expect({ error: 'Employee not found' });
    });

    it('should return 400 for invalid ID', async () => {
      await request(app)
        .delete('/employees/invalid')
        .expect(400)
        .expect('Content-Type', /json/)
        .expect({ error: 'Invalid employee ID' });
    });
  });

  // Test root endpoint
  describe('GET /', () => {
    it('should return health check message', async () => {
      await request(app)
        .get('/')
        .expect(200)
        .expect('Content-Type', /json/)
        .expect({ message: 'Employee Management API is running!' });
    });
  });
});