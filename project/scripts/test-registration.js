const axios = require('axios');

async function testRegistration() {
  const testUser = {
    name: 'Test User',
    email: `test${Date.now()}@example.com`,
    password: 'test1234',
  };

  console.log('🔄 Testing registration with:', { ...testUser, password: '[REDACTED]' });

  try {
    const response = await axios.post('http://localhost:3001/api/auth/register', testUser, {
      headers: { 'Content-Type': 'application/json' },
    });

    console.log('✅ Registration successful!', response.data);
  } catch (error) {
    console.error('❌ Registration failed:', {
      status: error.response?.status,
      data: error.response?.data,
      message: error.message,
    });
  }
}

testRegistration();
