const db = require('./config/database');

db.all('SELECT id, name, email, role FROM Users', [], (err, users) => {
  if (err) {
    console.error('Error:', err.message);
    process.exit(1);
  }
  
  console.log('=== ALL USERS IN DATABASE ===');
  if (users.length === 0) {
    console.log('❌ No users found! Database is empty.');
  } else {
    users.forEach(user => {
      console.log(`
ID: ${user.id}
Name: ${user.name}
Email: ${user.email}
Role: ${user.role}
---`);
    });
  }
  process.exit(0);
});
