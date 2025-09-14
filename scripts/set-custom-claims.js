#!/usr/bin/env node

/**
 * Script to set custom claims for users
 * Usage: node scripts/set-custom-claims.js <uid> <role>
 * Roles: student, advisor, admin
 */

const { initializeApp, cert } = require('firebase-admin/app');
const { getAuth } = require('firebase-admin/auth');

// Initialize Firebase Admin
const app = initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey: process.env.FIREBASE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  }),
});

const auth = getAuth(app);

async function setCustomClaims(uid, role) {
  try {
    // Validate role
    const validRoles = ['student', 'advisor', 'admin'];
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role. Must be one of: ${validRoles.join(', ')}`);
    }

    // Set custom claims
    await auth.setCustomUserClaims(uid, { role });
    
    console.log(`✅ Successfully set role '${role}' for user ${uid}`);
    
    // Verify the claims were set
    const user = await auth.getUser(uid);
    console.log(`📋 User ${uid} custom claims:`, user.customClaims);
    
  } catch (error) {
    console.error('❌ Error setting custom claims:', error.message);
    process.exit(1);
  }
}

// Main execution
async function main() {
  const args = process.argv.slice(2);
  
  if (args.length !== 2) {
    console.log('Usage: node scripts/set-custom-claims.js <uid> <role>');
    console.log('Roles: student, advisor, admin');
    process.exit(1);
  }
  
  const [uid, role] = args;
  
  console.log(`🔧 Setting custom claims for user ${uid} with role ${role}...`);
  await setCustomClaims(uid, role);
  
  process.exit(0);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
  process.exit(1);
});

main();
