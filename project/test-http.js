const http = require('http');

const options = {
  hostname: 'localhost',
  port: 3000,
  path: '/api/check-env',
  method: 'GET'
};

const req = http.request(options, (res) => {
  console.log('Status:', res.statusCode);
  console.log('Headers:', res.headers);

  let data = '';
  res.on('data', (chunk) => {
    data += chunk;
  });

  res.on('end', () => {
    console.log('Response body:', data);
  });
});

req.on('error', (e) => {
  console.error('Error:', e.message);
});

req.end();
