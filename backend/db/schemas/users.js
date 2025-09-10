const createUsersTableQuery = `
    CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(255) NOT NULL,
        email VARCHAR(255) UNIQUE NOT NULL,
        role VARCHAR(50) DEFAULT 'buyer' CHECK (role IN ('buyer', 'seller')),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
`;

export { createUsersTableQuery };
