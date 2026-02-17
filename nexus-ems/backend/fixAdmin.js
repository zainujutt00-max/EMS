// Run this to fix the admin user: node fixAdmin.js
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Define User schema
const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['admin', 'employee', 'manager'], default: 'employee' },
  designation: { type: String, default: '' },
  departmentId: { type: String, default: '' },
  salary: { type: Number, default: 0 },
  dateOfJoining: { type: Date, default: Date.now },
  dob: { type: Date },
  gender: { type: String, default: '' },
  maritalStatus: { type: String, default: '' },
  avatar: { type: String, default: '' }
}, { timestamps: true });

const fixAdmin = async () => {
  try {
    // Connect directly to MongoDB
    const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/nexus-ems';
    await mongoose.connect(MONGO_URI);
    console.log('✅ Connected to MongoDB');
    
    const User = mongoose.models.User || mongoose.model('User', userSchema);
    
    // Find admin user
    let admin = await User.findOne({ email: 'admin@nexus.com' });
    
    if (!admin) {
      console.log('❌ Admin user not found. Creating new admin user...');
      
      // Create new admin with pre-hashed password
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password', salt);
      
      admin = await User.create({
        name: 'Admin User',
        email: 'admin@nexus.com',
        password: hashedPassword,
        role: 'admin'
      });
      
      console.log('✅ Admin user created successfully!');
    } else {
      console.log('✅ Admin user found. Updating password...');
      
      // Update password directly with hash
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash('password', salt);
      
      // Update directly without triggering pre-save hook
      await User.updateOne(
        { email: 'admin@nexus.com' },
        { $set: { password: hashedPassword, role: 'admin', name: 'Admin User' } }
      );
      
      console.log('✅ Admin password updated successfully!');
    }
    
    // Verify the password works
    admin = await User.findOne({ email: 'admin@nexus.com' });
    const isMatch = await bcrypt.compare('password', admin.password);
    
    console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Admin User Details:');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:    admin@nexus.com');
    console.log('Password: password');
    console.log('Role:     admin');
    console.log('Name:     ' + admin.name);
    console.log('ID:       ' + admin._id);
    console.log('Password Hash Verification:', isMatch ? '✅ VALID' : '❌ INVALID');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    if (!isMatch) {
      console.error('❌ ERROR: Password hash verification failed!');
      process.exit(1);
    }
    
    console.log('✅ You can now login with these credentials.');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error:', err.message);
    process.exit(1);
  }
};

fixAdmin();
