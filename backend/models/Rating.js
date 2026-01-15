const db = require('../config/database');

class Rating {
  static create(ratingData) {
    return new Promise((resolve, reject) => {
      const { user_id, store_id, rating } = ratingData;
      
      // Use INSERT OR REPLACE to handle duplicates
      const sql = `
        INSERT INTO Ratings (user_id, store_id, rating) 
        VALUES (?, ?, ?)
        ON CONFLICT(user_id, store_id) 
        DO UPDATE SET rating = excluded.rating, created_at = CURRENT_TIMESTAMP
      `;
      
      db.run(sql, [user_id, store_id, rating], function(err) {
        if (err) reject(err);
        else resolve({ id: this.lastID, ...ratingData });
      });
    });
  }

  static findByUserAndStore(userId, storeId) {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT * FROM Ratings WHERE user_id = ? AND store_id = ?';
      db.get(sql, [userId, storeId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static findByStore(storeId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          r.id, r.rating, r.created_at,
          u.id as user_id, u.name as user_name, u.email as user_email
        FROM Ratings r
        JOIN Users u ON r.user_id = u.id
        WHERE r.store_id = ?
        ORDER BY r.created_at DESC
      `;
      db.all(sql, [storeId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static findByUser(userId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          r.id, r.rating, r.created_at,
          s.id as store_id, s.name as store_name, s.address as store_address
        FROM Ratings r
        JOIN Stores s ON r.store_id = s.id
        WHERE r.user_id = ?
        ORDER BY r.created_at DESC
      `;
      db.all(sql, [userId], (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    });
  }

  static update(userId, storeId, newRating) {
    return new Promise((resolve, reject) => {
      const sql = `
        UPDATE Ratings 
        SET rating = ?, created_at = CURRENT_TIMESTAMP 
        WHERE user_id = ? AND store_id = ?
      `;
      
      db.run(sql, [newRating, userId, storeId], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }

  static delete(userId, storeId) {
    return new Promise((resolve, reject) => {
      const sql = 'DELETE FROM Ratings WHERE user_id = ? AND store_id = ?';
      db.run(sql, [userId, storeId], function(err) {
        if (err) reject(err);
        else resolve({ changes: this.changes });
      });
    });
  }

  static count() {
    return new Promise((resolve, reject) => {
      const sql = 'SELECT COUNT(*) as count FROM Ratings';
      db.get(sql, (err, row) => {
        if (err) reject(err);
        else resolve(row.count);
      });
    });
  }

  static getStoreStats(storeId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          COUNT(*) as totalRatings,
          COALESCE(AVG(rating), 0) as avgRating,
          MIN(rating) as minRating,
          MAX(rating) as maxRating
        FROM Ratings
        WHERE store_id = ?
      `;
      db.get(sql, [storeId], (err, row) => {
        if (err) reject(err);
        else resolve(row);
      });
    });
  }

  static getRatingDistribution(storeId) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          rating,
          COUNT(*) as count
        FROM Ratings
        WHERE store_id = ?
        GROUP BY rating
        ORDER BY rating DESC
      `;
      db.all(sql, [storeId], (err, rows) => {
        if (err) reject(err);
        else {
          // Create distribution object with all ratings (1-5)
          const distribution = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
          rows.forEach(row => {
            distribution[row.rating] = row.count;
          });
          resolve(distribution);
        }
      });
    });
  }
}

module.exports = Rating;

