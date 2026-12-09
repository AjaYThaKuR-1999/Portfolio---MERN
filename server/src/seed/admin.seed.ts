import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { connectDatabase } from '../config/db';
import { env } from '../config/env';
import { Admin } from '../models/admin.model';

async function seedAdmin() {
  try {
    await connectDatabase();

    const { name, email, password } = env.adminSeed;
    const hashedPassword = await bcrypt.hash(password, 12);

    const existing = await Admin.findOne({ email: email.toLowerCase() });

    if (existing) {
      existing.name = name;
      existing.password = hashedPassword;
      await existing.save();
      console.log(`Admin updated: ${existing.email}`);
    } else {
      const created = await Admin.create({
        name,
        email: email.toLowerCase(),
        password: hashedPassword,
      });
      console.log(`Admin seeded: ${created.email}`);
    }
  } catch (error) {
    console.error('Admin seed failed:', error);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seedAdmin();
