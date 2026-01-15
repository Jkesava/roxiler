const db = require('../config/database');

class Store {
  static create(storeData) {
    return new Promise((resolve, reject) => {
      const { name, email, address, owner_id } = storeData;
      const sql = 'INSERT INTO Stores (name, email, address, owner_id) VALUES (?, ?, ?, ?)';
      
      db.run(sql, [name, email, address, owner_id], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, ...storeData });
      });
    });
  }

  static findById(id) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM Stores WHERE id = ?';
      db.get(sql, [id], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static findByOwnerId(ownerId) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM Stores WHERE owner_id = ?';
      db.get(sql, [ownerId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static findAll(filters = {}) {
    return new Promise((resolve, reject) => {
      let sql = `
        SELECT 
          s.id, s.name, s.email, s.address, s.owner_id,
          COALESCE(AVG(r.rating), 0) as avgRating,
          COUNT(r.id) as ratingCount
        FROM Stores s
        LEFT JOIN Ratings r ON s.id = r.store_id
        WHERE 1=1
      `;
      const params = [];

      if (filters.name) {
        sql += ' AND s.name LIKE ?';
        params.push(`%${filters.name}%`);
      }

      if (filters.email) {
        sql += ' AND s.email = ?';
        params.push(filters.email);
      }

      if (filters.search) {
        sql += ' AND (s.name LIKE ? OR s.address LIKE ?)';
        params.push(`%${filters.search}%`, `%${filters.search}%`);
      }

      sql += ' GROUP BY s.id';

      if (filters.sort) {
        const [field, order] = filters.sort.split(':');
        sql += ` ORDER BY ${field} ${order.toUpperCase()}`;
      } else {
        sql += ' ORDER BY avgRating DESC';
      }

      db.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static findAllWithUserRating(userId, filters = {}) {
    return new Promise((resolve, reject) => {
      let sql = `
        SELECT 
          s.id, s.name, s.address,
          COALESCE(AVG(r.rating), 0) as avgRating,
          COUNT(DISTINCT r.id) as totalRatings,
          ur.rating as userRating
        FROM Stores s
        LEFT JOIN Ratings r ON s.id = r.store_id
        LEFT JOIN Ratings ur ON s.id = ur.store_id AND ur.user_id = ?
        WHERE 1=1
      `;
      const params = [userId];

      if (filters.search) {
        sql += ' AND (s.name LIKE ? OR s.address LIKE ?)';
        params.push(`%${filters.search}%`, `%${filters.search}%`);
      }

      sql += ' GROUP BY s.id ORDER BY avgRating DESC';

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
      
      const sql = `UPDATE Stores SET ${setClause} WHERE id = ?`;
      
      db.run(sql, [...values, id], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }

  static delete(id) {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM Stores WHERE id = ?';
      db.run(sql, [id], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }

  static count() {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT COUNT(*) as count FROM Stores';
      db.get(sql, (err, row) => {
        if (err) reject(err);
        else resolve(row.count);
      });
    });
  }

  static getAverageRating(storeId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          COALESCE(AVG(rating), 0) as avgRating,
          COUNT(*) as totalRatings
        FROM Ratings
        WHERE store_id = ?
      `;
      db.get(sql, [storeId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }
}

module.exports = Store;

