require('dotenv').config();

const bcrypt = require('bcryptjs');
const connectDatabase = require('../config/database');
const Room = require('../models/Room');
const User = require('../models/User');

const demoRooms = [
  {
    roomNumber: '101',
    roomType: 'Single',
    pricePerNight: 89,
    capacity: 1,
    description: 'A quiet, sunlit room with warm timber, soft linen, and everything you need to slow down after a full day.',
    amenities: ['Queen bed', 'Rain shower', 'Wi-Fi', 'Breakfast nook'],
    imageUrl: 'https://images.unsplash.com/photo-1611892440504-42a792e24d32?auto=format&fit=crop&w=1400&q=85',
  },
  {
    roomNumber: '204',
    roomType: 'Double',
    pricePerNight: 139,
    capacity: 2,
    description: 'Our signature room pairs a comfortable king bed with a reading corner and a view over the courtyard.',
    amenities: ['King bed', 'Courtyard view', 'Wi-Fi', 'Rain shower'],
    imageUrl: 'https://images.unsplash.com/photo-1618221195710-dd6b41faaea6?auto=format&fit=crop&w=1400&q=85',
  },
  {
    roomNumber: '206',
    roomType: 'Twin',
    pricePerNight: 129,
    capacity: 2,
    description: 'Two comfortable beds and a little extra space make this an easy home base for friends travelling together.',
    amenities: ['Two beds', 'Work desk', 'Wi-Fi', 'Breakfast nook'],
    imageUrl: 'https://images.unsplash.com/photo-1616594039964-ae9021a400a0?auto=format&fit=crop&w=1400&q=85',
  },
  {
    roomNumber: '310',
    roomType: 'Family',
    pricePerNight: 189,
    capacity: 4,
    description: 'Room for everyone to settle in, with a generous lounge area, a sofa bed, and thoughtful family-friendly details.',
    amenities: ['King bed', 'Sofa bed', 'Lounge area', 'Wi-Fi'],
    imageUrl: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1400&q=85',
  },
  {
    roomNumber: '401',
    roomType: 'Suite',
    pricePerNight: 249,
    capacity: 3,
    description: 'A calm top-floor suite with separate living space, considered details, and room to make a longer stay your own.',
    amenities: ['Separate lounge', 'King bed', 'Bath tub', 'City view'],
    imageUrl: 'https://images.unsplash.com/photo-1616486338812-3dadae4b4ace?auto=format&fit=crop&w=1400&q=85',
  },
];

async function seedDemo() {
  await connectDatabase();

  if (await Room.countDocuments() === 0) {
    await Room.insertMany(demoRooms);
    console.log('Created ' + demoRooms.length + ' sample rooms.');
  } else {
    console.log('Rooms already exist; sample rooms were not added.');
  }

  const { ADMIN_NAME, ADMIN_EMAIL, ADMIN_PASSWORD } = process.env;
  if (ADMIN_NAME && ADMIN_EMAIL && ADMIN_PASSWORD) {
    if (ADMIN_PASSWORD.length < 12 || Buffer.byteLength(ADMIN_PASSWORD, 'utf8') > 72) {
      throw new Error('ADMIN_PASSWORD must be 12 to 72 bytes.');
    }
    const email = ADMIN_EMAIL.trim().toLowerCase();
    if (!(await User.exists({ email }))) {
      const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 12);
      await User.create({ name: ADMIN_NAME.trim(), email, passwordHash, role: 'admin' });
      console.log('Created admin account for ' + email + '.');
    } else {
      console.log('An account already exists for ' + email + '; admin account was not changed.');
    }
  } else {
    console.log('Admin account skipped; set the admin environment variables to create one.');
  }
}

seedDemo()
  .catch((error) => {
    console.error('Demo seed failed: ' + error.message);
    process.exitCode = 1;
  })
  .finally(() => require('mongoose').disconnect());
