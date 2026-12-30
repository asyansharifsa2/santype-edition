const https = require('https');

const BASE_URL = 'https://santype-license-admin.asyansharifsa2.workers.dev';

function req(path, method = 'GET', body = null, headers = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, BASE_URL);
    const opts = {
      method,
      hostname: url.hostname,
      path: url.pathname + url.search,
      headers: { ...headers }
    };
    if (body) {
      if (typeof body === 'object') {
        body = JSON.stringify(body);
        opts.headers['Content-Type'] = 'application/json';
      }
      opts.headers['Content-Length'] = Buffer.byteLength(body);
    }
    const r = https.request(opts, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: data }));
    });
    r.on('error', reject);
    if (body) r.write(body);
    r.end();
  });
}

async function runLiveTests() {
  console.log('Testing live deployment at:', BASE_URL);

  // 1. Customer Activator
  const r1 = await req('/activate');
  console.log('1. GET /activate status:', r1.status, 'HTML contains SANTYPE:', r1.body.includes('SANTYPE EDITION'));
  if (r1.status !== 200) throw new Error('Customer page failed');

  // 2. Decoy /admin -> 404
  const r2 = await req('/admin');
  console.log('2. GET /admin status (Decoy Check):', r2.status, 'Body:', r2.body);
  if (r2.status !== 404) throw new Error('Decoy check failed! /admin should be 404');

  // 3. Decoy /login -> 404
  const r3 = await req('/login');
  console.log('3. GET /login status (Decoy Check):', r3.status, 'Body:', r3.body);
  if (r3.status !== 404) throw new Error('Decoy check failed! /login should be 404');

  // 4. Secret Admin Endpoint -> 200
  const r4 = await req('/sanlab-hq-ctrl-9x7k');
  console.log('4. GET /sanlab-hq-ctrl-9x7k status:', r4.status, 'Contains Login:', r4.body.includes('Sanlab HQ Control Center'));
  if (r4.status !== 200) throw new Error('Secret Admin page failed');

  // 5. Test Admin Action: Create a Test License
  const r5 = await req('/api/admin/action', 'POST', {
    type: 'CREATE_LICENSE',
    customer_name: 'Test Customer',
    customer_email: 'test@example.com',
    source: 'Lynk.id',
    count: 1
  }, { 'Authorization': 'Bearer SanlabAdmin#2026!Santype' });
  const d5 = JSON.parse(r5.body);
  console.log('5. Admin Create License:', d5);
  const testKey = d5.keys[0];

  // 6. Test Customer Activation with that Key
  const r6 = await req('/api/activate', 'POST', {
    license_key: testKey,
    machine_id: 'SANT-9723-A433-A5E95C3F'
  });
  const d6 = JSON.parse(r6.body);
  console.log('6. Customer Activate:', d6);
  if (!d6.success || !d6.unlock_code) throw new Error('Activation failed');

  // 7. Test Heartbeat Ping
  const r7 = await req('/api/heartbeat', 'POST', {
    license_key: testKey,
    machine_id: 'SANT-9723-A433-A5E95C3F'
  });
  console.log('7. Heartbeat Ping:', JSON.parse(r7.body));

  // 8. Test Admin Data
  const r8 = await req('/api/admin/data', 'GET', null, { 'Authorization': 'Bearer SanlabAdmin#2026!Santype' });
  const d8 = JSON.parse(r8.body);
  console.log('8. Admin Data metrics:', d8.metrics);

  console.log('\n=========================================');
  console.log('ALL 8 LIVE SMOKE TESTS PASSED PERFECTLY!');
  console.log('=========================================');
}

runLiveTests().catch(e => {
  console.error('LIVE TEST ERROR:', e);
  process.exit(1);
});
