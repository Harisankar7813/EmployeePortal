const axios = require('axios');

// Test the login endpoint
async function testLogin() {
  try {
    console.log('🧪 Testing login endpoint...');
    
    const testCredentials = {
      userid: '00000001',
      password: '123'
    };
    
    console.log('📤 Sending request to:', 'http://localhost:3000/api/login');
    console.log('📋 Test credentials:', { userid: testCredentials.userid, password: '***' });
    
    const response = await axios.post('http://localhost:3000/api/login', testCredentials, {
      headers: {
        'Content-Type': 'application/json'
      },
      timeout: 30000
    });
    
    console.log('✅ Response received:');
    console.log('Status:', response.status);
    console.log('Data:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ Test failed:');
    if (error.response) {
      console.error('Status:', error.response.status);
      console.error('Data:', JSON.stringify(error.response.data, null, 2));
    } else {
      console.error('Error:', error.message);
    }
  }
}

// Test health endpoint
async function testHealth() {
  try {
    console.log('\n🏥 Testing health endpoint...');
    
    const response = await axios.get('http://localhost:3000/api/health');
    
    console.log('✅ Health check response:');
    console.log('Status:', response.status);
    console.log('Data:', JSON.stringify(response.data, null, 2));
    
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
  }
}

// Run tests
async function runTests() {
  console.log('🚀 Starting backend tests...\n');
  
  await testHealth();
  await testLogin();
  
  console.log('\n✨ Tests completed!');
}

// Run if this file is executed directly
if (require.main === module) {
  runTests();
}

module.exports = { testLogin, testHealth };
