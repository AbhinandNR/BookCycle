const fs = require('fs');
const path = require('path');

// Read .env.local
try {
  const envPath = path.join(__dirname, '.env.local');
  const envContent = fs.readFileSync(envPath, 'utf8');

  console.log('🔍 Checking your .env.local file...\n');

  const lines = envContent.split('\n');
  const mongoLine = lines.find(line => line.startsWith('MONGODB_URI='));

  if (mongoLine) {
    console.log('✅ MONGODB_URI found:');
    console.log(mongoLine.replace(/:[^:]+@/, ':***@')); // Hide password

    console.log('\n📊 Analysis:');
    const uri = mongoLine.replace('MONGODB_URI=', '');

    if (uri.includes('mongodb+srv://')) {
      console.log('✅ Using SRV connection string');
    } else if (uri.includes('mongodb://')) {
      console.log('✅ Using standard connection string');
    } else {
      console.log('❌ Invalid connection string format');
    }

    const parts = uri.split('@');
    if (parts.length === 2) {
      const credentials = parts[0].replace('mongodb+srv://', '').split(':');
      const hostDb = parts[1].split('/');

      console.log('👤 Username:', credentials[0]);
      console.log('🌐 Host:', hostDb[0]);
      console.log('🗄️ Database:', hostDb[1]?.split('?')[0] || 'default');

      console.log('\n🔧 Recommendations:');
      console.log('1. Verify username and password in MongoDB Atlas');
      console.log('2. Check if IP address is whitelisted');
      console.log('3. Ensure cluster is running');
      console.log('4. Database will be created automatically on first use');

    } else {
      console.log('❌ Invalid connection string format');
    }

  } else {
    console.log('❌ MONGODB_URI not found in .env.local');
  }

} catch (error) {
  console.log('❌ Error reading .env.local:', error.message);
}
