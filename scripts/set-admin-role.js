#!/usr/bin/env node

/**
 * Script to set user roles using Firebase Admin SDK
 * Usage: node scripts/set-admin-role.js <email> <role>
 * Example: node scripts/set-admin-role.js admin@university.edu admin
 */

const admin = require('firebase-admin');
const path = require('path');

// Initialize Firebase Admin
if (!admin.apps.length) {
  // Try to load service account from file or environment
  let serviceAccount;
  
  try {
    // Try loading from service account file
    serviceAccount = require(path.join(__dirname, '..', 'serviceAccountKey.json'));
  } catch (error) {
    // Fall back to environment variables
    if (process.env.FIREBASE_PROJECT_ID && process.env.FIREBASE_CLIENT_EMAIL && process.env.FIREBASE_PRIVATE_KEY) {
      serviceAccount = {
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n'),
      };
    } else {
      console.error('❌ Firebase configuration not found. Please set environment variables or provide serviceAccountKey.json');
      process.exit(1);
    }
  }

  admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
  });
}

const auth = admin.auth();
const firestore = admin.firestore();

async function setUserRole(email, role) {
  try {
    console.log(`🔍 Looking up user: ${email}`);
    
    // Get user by email
    const userRecord = await auth.getUserByEmail(email);
    const uid = userRecord.uid;
    
    console.log(`👤 Found user: ${uid}`);
    
    // Validate role
    const validRoles = ['student', 'advisor', 'admin'];
    if (!validRoles.includes(role)) {
      throw new Error(`Invalid role: ${role}. Must be one of: ${validRoles.join(', ')}`);
    }
    
    // Set custom claims
    console.log(`🔐 Setting custom claims: role=${role}`);
    await auth.setCustomUserClaims(uid, { role });
    
    // Also update Firestore for UI fallback
    console.log(`💾 Updating Firestore user document`);
    await firestore.collection('users').doc(uid).set({
      role,
      email,
      updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    
    console.log(`✅ Successfully set role for ${email} to ${role}`);
    
    // Create audit log
    await firestore.collection('audit_logs').add({
      type: 'role_assignment',
      targetUserId: uid,
      targetEmail: email,
      newRole: role,
      assignedBy: 'system-script',
      timestamp: admin.firestore.FieldValue.serverTimestamp(),
    });
    
    console.log(`📝 Audit log created`);
    
  } catch (error) {
    console.error(`❌ Error setting role:`, error.message);
    process.exit(1);
  }
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length !== 2) {
    console.log(`
Usage: node scripts/set-admin-role.js <email> <role>

Arguments:
  email    User email address
  role     Role to assign (student, advisor, admin)

Examples:
  node scripts/set-admin-role.js admin@university.edu admin
  node scripts/set-admin-role.js advisor@university.edu advisor
  node scripts/set-admin-role.js student@university.edu student

Environment Variables Required:
  FIREBASE_PROJECT_ID
  FIREBASE_CLIENT_EMAIL  
  FIREBASE_PRIVATE_KEY

Or provide serviceAccountKey.json in project root.
`);
    process.exit(1);
  }
  
  const [email, role] = args;
  
  console.log(`🚀 Setting role for user...`);
  console.log(`   Email: ${email}`);
  console.log(`   Role: ${role}`);
  console.log('');
  
  await setUserRole(email, role);
  
  console.log(`\n🎉 Role assignment completed successfully!`);
  process.exit(0);
}

// Handle unhandled promise rejections
process.on('unhandledRejection', (error) => {
  console.error('❌ Unhandled promise rejection:', error);
  process.exit(1);
});

// Run the script
main().catch(console.error);
