const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('./models/user');
const config = require('./config');

mongoose.connect(config.mongoUri)
.then(async () => {
    const adminPassword = await bcrypt.hash('admin123', 10);
    const viewerPassword = await bcrypt.hash('viewer123', 10);

    await User.findOneAndUpdate(
        { username: 'sawan_admin' },
        { username: 'sawan_admin', password: adminPassword, role: 'admin' },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    await User.findOneAndUpdate(
        { username: 'sawan_viewer' },
        { username: 'sawan_viewer', password: viewerPassword, role: 'viewer' },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );

    console.log('Test users ready:');
    console.log('Admin: sawan_admin / admin123');
    console.log('Viewer: sawan_viewer / viewer123');
    process.exit();
})
.catch((err) => console.log(err));
