const db = require('../config/database');

exports.getDashboard = (req, res) => {
  const ownerId = req.user.id;

  // Get owner's store
  db.get('SELECT id, name FROM Stores WHERE owner_id = ?', [ownerId], (err, store) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    if (!store) {
      return res.status(404).json({ error: 'No store found for this owner' });
    }

    // Get average rating
    const avgSql = `
      SELECT 
        COALESCE(AVG(rating), 0) as avgRating,
        COUNT(*) as totalRatings
      FROM Ratings
      WHERE store_id = ?
    `;

    db.get(avgSql, [store.id], (err, stats) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }

      // Get list of raters
      const ratersSql = `
        SELECT 
          u.id, u.name, u.email,
          r.rating, r.created_at
        FROM Ratings r
        JOIN Users u ON r.user_id = u.id
        WHERE r.store_id = ?
        ORDER BY r.created_at DESC
      `;

      db.all(ratersSql, [store.id], (err, raters) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        res.json({
          store: {
            id: store.id,
            name: store.name
          },
          avgRating: stats.avgRating,
          totalRatings: stats.totalRatings,
          raters: raters
        });
      });
    });
  });
};

