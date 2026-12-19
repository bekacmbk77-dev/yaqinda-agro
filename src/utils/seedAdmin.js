// ============================================================
// SUPER ADMIN SEED — Server ishga tushganda admin bo'lmasa,
// bitta admin akkauntini avtomatik yaratadi.
// ============================================================
const User = require('../models/User');

const DEFAULT_ADMIN_PHONE = process.env.ADMIN_PHONE || '+998900000000';
const DEFAULT_ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'admin12345';

const seedAdmin = async () => {
  try {
    const existingAdmin = await User.findOne({ role: 'admin' });
    if (existingAdmin) return existingAdmin;

    // Bu telefon boshqa rol bilan band bo'lsa, uni admin qilmaymiz
    const phoneTaken = await User.findOne({ phone: DEFAULT_ADMIN_PHONE });
    if (phoneTaken) {
      console.warn(
        `Admin akkaunti yaratilmadi: ${DEFAULT_ADMIN_PHONE} raqami band (rol: ${phoneTaken.role})`
      );
      return null;
    }

    const admin = await User.create({
      fullName: 'Super Admin',
      phone: DEFAULT_ADMIN_PHONE,
      password: DEFAULT_ADMIN_PASSWORD,
      role: 'admin',
      region: 'Toshkent shahri',
      district: 'Yakkasaroy',
    });

    console.log('==============================================');
    console.log('Super Admin akkaunti yaratildi:');
    console.log(`  Telefon: ${DEFAULT_ADMIN_PHONE}`);
    console.log(`  Parol:   ${DEFAULT_ADMIN_PASSWORD}`);
    console.log('  Parolni keyin o\'zgartirishni unutmang!');
    console.log('==============================================');

    return admin;
  } catch (error) {
    console.error('Admin seed xatosi:', error.message);
    return null;
  }
};

module.exports = seedAdmin;
