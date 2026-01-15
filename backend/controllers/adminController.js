const db = require('../config/database');
const bcrypt = require('bcrypt');

exports.getDashboard = (req, res) => {
  const queries = {
    users: 'SELECT COUNT(*) as count FROM Users',
    stores: 'SELECT COUNT(*) as count FROM Stores',
    ratings: 'SELECT COUNT(*) as count FROM Ratings'
  };

  Promise.all([
    new Promise((resolve, reject) => {
      db.get(queries.users, (err, row) => err ? reject(err) : resolve(row.count));
    }),
    new Promise((resolve, reject) => {
      db.get(queries.stores, (err, row) => err ? reject(err) : resolve(row.count));
    }),
    new Promise((resolve, reject) => {
      db.get(queries.ratings, (err, row) => err ? reject(err) : resolve(row.count));
    })
  ])
  .then(([usersCount, storesCount, ratingsCount]) => {
    res.json({
      totalUsers: usersCount,
      totalStores: storesCount,
      totalRatings: ratingsCount
    });
  })
  .catch(err => res.status(500).json({ error: err.message }));
};

exports.getStores = (req, res) => {
  const { name, email, sort } = req.query;
  
  let sql = `
    SELECT 
      s.id, s.name, s.email, s.address,
      COALESCE(AVG(r.rating), 0) as avgRating,
      COUNT(r.id) as ratingCount
    FROM Stores s
    LEFT JOIN Ratings r ON s.id = r.store_id
    WHERE 1=1
  `;
  const params = [];

  if (name) {
    sql += ' AND s.name LIKE ?';
    params.push(`%${name}%`);
  }

  if (email) {
    sql += ' AND s.email = ?';
    params.push(email);
  }

  sql += ' GROUP BY s.id';

  if (sort) {
    const [field, order] = sort.split(':');
    sql += ` ORDER BY ${field} ${order.toUpperCase()}`;
  }

  db.all(sql, params, (err, stores) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(stores);
  });
};

exports.addStore = (req, res) => {
  const { name, email, address, owner_id } = req.body;

  const sql = 'INSERT INTO Stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)';
  db.run(sql, [name, email, address, owner_id], function(err) {
    if (err) {
      if (err.message.includes('UNIQUE')) {
        return res.status(400).json({ error: 'Store email already exists' });
      }
      return res.status(500).json({ error: err.message });
    }

    res.status(201).json({ 
      message: 'Store created successfully',
      storeId: this.lastID 
    });
  });
};

exports.getUsers = (req, res) => {
  const { name, email, role, sort } = req.query;
  
  let sql = 'SELECT id, name, email, address, role, created_at FROM Users WHERE 1=1';
  const params = [];

  if (name) {
    sql += ' AND name LIKE ?';
    params.push(`%${name}%`);
  }

  if (email) {
    sql += ' AND email = ?';
    params.push(email);
  }

  if (role) {
    sql += ' AND role = ?';
    params.push(role);
  }

  if (sort) {
    const [field, order] = sort.split(':');
    sql += ` ORDER BY ${field} ${order.toUpperCase()}`;
  }

  db.all(sql, params, (err, users) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(users);
  });
};

exports.getUserById = (req, res) => {
  const userId = req.params.id;

  const sql = `
    SELECT 
      u.id, u.name, u.email, u.address, u.role,
      s.id as store_id, s.name as store_name,
      COALESCE(AVG(r.rating), 0) as store_rating
    FROM Users u
    LEFT JOIN Stores s ON u.id = s.owner_id AND u.role = 'owner'
    LEFT JOIN Ratings r ON s.id = r.store_id
    WHERE u.id = ?
    GROUP BY u.id
  `;

  db.get(sql, [userId], (err, user) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }
    res.json(user);
  });
};

exports.addUser = (req, res) => {
  const { name, email, password, address, role } = req.body;

  bcrypt.hash(password, 10, (err, hashedPassword) => {
    if (err) {
      return res.status(500).json({ error: 'Error hashing password' });
    }

    const sql = 'INSERT INTO Users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)';
    db.run(sql, [name, email, hashedPassword, address, role], function(err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(400).json({ error: 'Email already exists' });
        }
        return res.status(500).json({ error: err.message });
      }

      res.status(201).json({ 
        message: 'User created successfully',
        userId: this.lastID 
      });
    });
  });
};
