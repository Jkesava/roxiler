const db = require('../config/database');

class User {
  static create(userData) {
    return new Promise((resolve, reject) => {
      const { name, email, password, address, role } = userData;
      const sql = 'INSERT INTO Users (name, email, password, address, role) VALUES (?, ?, ?, ?, ?)';
      
      db.run(sql, [name, email, password, address, role], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, ...userData });
      });
    });
  }

  static findByEmail(email) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM Users WHERE email = ?';
      db.get(sql, [email], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT id, name, email, address, role, created_at FROM Users WHERE id = ?';
      db.get(sql, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static findAll(filters = {}) {
    return new Promise((resolve, reject) => {
      let sql = 'SELECT id, name, email, address, role, created_at FROM Users WHERE 1=1';
      const params = [];

      if (filters.name) {
        sql += ' AND name LIKE ?';
        params.push(`%${filters.name}%`);
      }

      if (filters.email) {
        sql += ' AND email = ?';
        params.push(filters.email);
      }

      if (filters.role) {
        sql += ' AND role = ?';
        params.push(filters.role);
      }

      if (filters.sort) {
        const [field, order] = filters.sort.split(':');
        sql += ` ORDER BY ${field} ${order.toUpperCase()}`;
      }

      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static update(id, updates) {
    return new Promise((resolve, reject) => {
      const fields = Object.keys(updates);
      const values = Object.values(updates);
      const setClause = fields.map(f => `${f} = ?`).join(', ');
      
      const sql = `UPDATE Users SET ${setClause} WHERE id = ?`;
      
      db.run(sql, [...values, id], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM Users WHERE id = ?';
      db.run(sql, [id], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }

  static count() {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT COUNT(*) as count FROM Users';
      db.get(sql, (err, row) => {
        if (err) reject(err);
        else resolve(row.count);
      });
    });
  }

  static countByRole(role) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT COUNT(*) as count FROM Users WHERE role = ?';
      db.get(sql, [role], (err, row) => {
        if (err) reject(err);
        else resolve(row.count);
      });
    });
  }
}

module.exports = User;

