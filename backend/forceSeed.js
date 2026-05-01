const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const config = require('./config');

const UserSchema = new mongoose.Schema({
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['admin', 'analyst', 'viewer'], default: 'viewer' }
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

async function seed() {
    try {
        await mongoose.connect(config.mongoUri);
        console.log('Connected to MongoDB...');

        await User.deleteMany({});

        const adminPassword = await bcrypt.hash('admin123', 10);
        const viewerPassword = await bcrypt.hash('viewer123', 10);

        await User.create([
            {
                username: 'sawan_admin',
                password: adminPassword,
                role: 'admin'
            },
            {
                username: 'sawan_viewer',
                password: viewerPassword,
                role: 'viewer'
            }
        ]);

        console.log('SUCCESS: Test users created!');
        console.log('Admin: sawan_admin / admin123');
        console.log('Viewer: sawan_viewer / viewer123');

        mongoose.connection.close();
    } catch (err) {
        console.error('Error:', err);
    }
}

seed();
