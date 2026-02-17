// Optional: run this once to create an admin user (node seedAdmin.js)
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const connectDB = require('./config/db');

const seed = async () => {
  try {
    await connectDB();
    
    // Check for admin@nexus.com
    let admin = await User.findOne({ email: 'admin@nexus.com' });
    
    if (admin) {
      console.log('Admin user (admin@nexus.com) already exists');
      // Update password and role if needed
      admin.password = 'password'; // Will be hashed by pre-save hook
      admin.role = 'admin'; // Ensure role is lowercase 'admin'
      admin.name = 'Admin User'; // Update name
      await admin.save();
      console.log('Admin user updated successfully!');
      console.log('Email: admin@nexus.com');
      console.log('Password: password');
      console.log('Role: admin');
      process.exit(0);
    }
    
    // Create admin user
    admin = await User.create({ 
      name: 'Admin User', 
      email: 'admin@nexus.com', 
      password: 'password', // Will be hashed by pre-save hook
      role: 'admin' // Use lowercase to match updated schema
    });
    
    console.log('\n✅ Admin user created successfully!');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Email:    admin@nexus.com');
    console.log('Password: password');
    console.log('Role:     admin');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    console.log('You can now login with these credentials.');
    
    process.exit(0);
  } catch (err) {
    console.error('❌ Error creating admin user:', err.message);
    if (err.message.includes('duplicate key')) {
      console.error('A user with this email already exists. The admin user was updated instead.');
    }
    process.exit(1);
  }
};

seed();
