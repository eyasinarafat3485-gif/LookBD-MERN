import { ObjectId } from 'mongodb';
import { connectDatabase, getCollection, getMongoClient } from '../config/db.js';
import { COLLECTIONS } from '../config/collections.js';
import { getAuth } from '../config/auth.js';

async function seedAdmin() {
  const email = process.env.SEED_ADMIN_EMAIL || 'admin@lookbd.com';
  const password = process.env.SEED_ADMIN_PASSWORD;
  const name = process.env.SEED_ADMIN_NAME || 'LookBD Admin';

  if (!password || password.length < 8) {
    console.error(
      'SEED_ADMIN_PASSWORD must be set in environment and at least 8 characters long.'
    );
    process.exit(1);
  }

  await connectDatabase();
  const usersCol = getCollection<{ _id: ObjectId; email: string; role: string }>(
    COLLECTIONS.USERS
  );

  const existing = await usersCol.findOne({ email: email.toLowerCase() });
  if (existing) {
    await usersCol.updateOne(
      { _id: existing._id },
      { $set: { role: 'admin', isActive: true, updatedAt: new Date() } }
    );
    console.log(`Updated existing user ${email} to role: admin`);
  } else {
    const auth = getAuth();
    const res = await auth.api.signUpEmail({
      body: { name, email, password },
    });

    if (!res?.user?.id) {
      throw new Error('Failed to create admin user via Better Auth');
    }

    await usersCol.updateOne(
      { _id: new ObjectId(res.user.id) },
      { $set: { role: 'admin', isActive: true, updatedAt: new Date() } }
    );
    console.log(`Created admin user ${email}`);
  }

  await getMongoClient().close();
}

seedAdmin().catch((err) => {
  console.error('Admin seed failed:', err);
  process.exit(1);
});
