#!/usr/bin/env node

// Production readiness test for Spin2Dine
// Run this to ensure all features work before deployment

import https from 'https';
import http from 'http';

const baseUrl = 'http://localhost:5000';

async function testAPI(endpoint, data = null) {
  return new Promise((resolve, reject) => {
    const options = {
      hostname: 'localhost',
      port: 5000,
      path: endpoint,
      method: data ? 'POST' : 'GET',
      headers: data ? {
        'Content-Type': 'application/json',
        'Content-Length': Buffer.byteLength(JSON.stringify(data))
      } : {}
    };

    const req = http.request(options, (res) => {
      let responseData = '';
      res.on('data', (chunk) => responseData += chunk);
      res.on('end', () => {
        try {
          const parsed = JSON.parse(responseData);
          resolve({ status: res.statusCode, data: parsed });
        } catch (e) {
          resolve({ status: res.statusCode, data: responseData });
        }
      });
    });

    req.on('error', reject);
    if (data) req.write(JSON.stringify(data));
    req.end();
  });
}

async function runTests() {
  console.log('🧪 Testing Spin2Dine Production Readiness...\n');

  const tests = [
    {
      name: 'Google Places Search',
      endpoint: '/api/google-places/search',
      data: {
        location: 'New York City',
        radius: 5000,
        cuisines: ['italian'],
        priceRanges: [1, 2]
      }
    },
    {
      name: 'AI Restaurant Analysis',
      endpoint: '/api/ai/analyze-restaurants',
      data: {
        restaurants: [{
          id: 0,
          name: 'Test Restaurant',
          types: 'restaurant',
          rating: 4.5,
          priceLevel: 2
        }],
        preferences: {
          location: 'test',
          cuisines: ['italian']
        }
      }
    },
    {
      name: 'Restaurant Discovery',
      endpoint: '/api/ai/discover-restaurants',
      data: {
        cuisine: 'italian',
        location: 'New York City',
        radius: 5000,
        priceLevel: 2
      }
    },
    {
      name: 'Restaurant Validation',
      endpoint: '/api/ai/validate-restaurants',
      data: {
        restaurants: [{
          name: 'Test Restaurant',
          types: ['restaurant'],
          rating: 4.5
        }]
      }
    }
  ];

  let passed = 0;
  let failed = 0;

  for (const test of tests) {
    try {
      console.log(`🔍 Testing: ${test.name}`);
      const result = await testAPI(test.endpoint, test.data);
      
      if (result.status === 200) {
        console.log(`✅ ${test.name}: PASSED`);
        passed++;
      } else {
        console.log(`❌ ${test.name}: FAILED (Status: ${result.status})`);
        failed++;
      }
    } catch (error) {
      console.log(`❌ ${test.name}: ERROR - ${error.message}`);
      failed++;
    }
    console.log('');
  }

  console.log('📊 Test Results:');
  console.log(`✅ Passed: ${passed}`);
  console.log(`❌ Failed: ${failed}`);
  console.log(`📈 Success Rate: ${Math.round((passed / (passed + failed)) * 100)}%`);

  if (failed === 0) {
    console.log('\n🎉 All tests passed! App is ready for deployment.');
  } else {
    console.log('\n⚠️ Some tests failed. Please fix issues before deployment.');
  }
}

// Check if API keys are configured
const requiredEnvVars = ['GOOGLE_PLACES_API_KEY', 'OPENAI_API_KEY'];
const missingVars = requiredEnvVars.filter(v => !process.env[v]);

if (missingVars.length > 0) {
  console.log('❌ Missing environment variables:');
  missingVars.forEach(v => console.log(`   - ${v}`));
  console.log('\nPlease configure API keys before testing.');
  process.exit(1);
}

runTests().catch(console.error);