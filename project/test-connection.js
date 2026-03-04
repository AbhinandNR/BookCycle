const http = require('http');

console.log('🔍 Testing environment variables endpoint...');

const req = http.get('http://localhost:3000/api/check-env', (res) => {
  console.log('📊 Status Code:', res.statusCode);

  let data = '';
  res.on('data', (chunk) => data += chunk);
  res.on('end', () => {
    try {
      const response = JSON.parse(data);
      console.log('✅ Response:', JSON.stringify(response, null, 2));
    } catch (e) {
      console.log('📄 Raw response:', data);
    }
  });
});

req.on('error', (err) => {
  console.log('❌ Connection failed:', err.message);
  console.log('💡 Make sure the development server is running: npm run dev');
});

req.setTimeout(5000, () => {
  console.log('⏰ Request timed out');
  req.destroy();
});
