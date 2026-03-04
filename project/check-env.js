const fs = require('fs');
const path = require('path');

try {
  const envPath = path.join(__dirname, '.env.local');
  const envContent = fs.readFileSync(envPath, 'utf8');

  console.log('📄 Checking .env.local file...');
  console.log('File exists and is readable');

  const lines = envContent.split('\n');
  const mongoLine = lines.find(line => line.startsWith('MONGODB_URI='));

  if (mongoLine) {
    console.log('✅ MONGODB_URI found in .env.local');
    console.log('Connection string length:', mongoLine.length);
    console.log('Contains mongodb:// or mongodb+srv://:', mongoLine.includes('mongodb'));
  } else {
    console.log('❌ MONGODB_URI not found in .env.local');
  }

  console.log('\n🔍 Environment variables loaded:');
  console.log('NODE_ENV:', process.env.NODE_ENV || 'not set');
  console.log('MONGODB_URI exists:', !!process.env.MONGODB_URI);

} catch (error) {
  console.error('❌ Error reading .env.local:', error.message);
}
