-- Create employees table
CREATE TABLE IF NOT EXISTS employees (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  position VARCHAR(100),
  salary DECIMAL(10, 2),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert sample data (optional)
-- INSERT INTO employees (name, email, position, salary) VALUES 
-- ('John Doe', 'john.doe@example.com', 'Software Engineer', 75000),
-- ('Jane Smith', 'jane.smith@example.com', 'Project Manager', 85000);