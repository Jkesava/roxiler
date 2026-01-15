const db = require('../config/database');

exports.getStores = (req, res) => {
  const { search } = req.query;
  const userId = req.user.id;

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

  if (search) {
    sql += ' AND (s.name LIKE ? OR s.address LIKE ?)';
    params.push(`%${search}%`, `%${search}%`);
  }

  sql += ' GROUP BY s.id ORDER BY avgRating DESC';

  db.all(sql, params, (err, stores) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(stores);
  });
};

exports.submitRating = (req, res) => {
  const { store_id, rating } = req.body;
  const userId = req.user.id;

  // Check if store exists
  db.get('SELECT id FROM Stores WHERE id = ?', [store_id], (err, store) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (!store) {
      return res.status(404).json({ error: 'Store not found' });
    }

    // Insert or replace rating
    const sql = `
      INSERT INTO Ratings (user_id, store_id, rating) 
      VALUES (?, ?, ?)
      ON CONFLICT(user_id, store_id) 
      DO UPDATE SET rating = excluded.rating, created_at = CURRENT_TIMESTAMP
    `;

    db.run(sql, [userId, store_id, rating], function(err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      res.json({ 
        message: 'Rating submitted successfully',
        ratingId: this.lastID 
      });
    });
  });
};

exports.updateRating = (req, res) => {
  const { rating } = req.body;
  const storeId = req.params.storeId;
  const userId = req.user.id;

  const sql = 'UPDATE Ratings SET rating = ?, created_at = CURRENT_TIMESTAMP WHERE user_id = ? AND store_id = ?';

  db.run(sql, [rating, userId, storeId], function(err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (this.changes === 0) {
      return res.status(404).json({ error: 'Rating not found' });
    }

    res.json({ message: 'Rating updated successfully' });
  });
};

