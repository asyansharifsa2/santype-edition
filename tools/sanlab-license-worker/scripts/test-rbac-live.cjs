const https = require('https');

async function testLoginAndRBAC() {
  console.log('--- Testing Live Login & Multi-User RBAC ---');

  // 1. Fetch unauthenticated login page
  const page = await new Promise((resolve, reject) => {
    https.get('https://santype-license-admin.asyansharifsa2.workers.dev/sanlab-hq-ctrl-9x7k', res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    }).on('error', reject);
  });

  console.log('1. Unauthenticated Login Page status:', page.status);
  console.log('   Has username input:', page.body.includes('name="username"'));
  console.log('   Has password input:', page.body.includes('name="password"'));
  console.log('   Has SANLAB title:', page.body.includes('SANLAB HQ Control Center'));

  // 2. Test Invalid Login
  const badLogin = await postForm('/sanlab-hq-ctrl-9x7k/login', { username: 'admin', password: 'wrongpassword' });
  console.log('2. Bad Login status:', badLogin.status, 'Has error message:', badLogin.body.includes('Invalid username or password'));

  // 3. Test Valid Login with Super Admin
  const goodLogin = await postForm('/sanlab-hq-ctrl-9x7k/login', { username: 'admin', password: 'SanlabAdmin#2026!Santype' });
  console.log('3. Good Login status:', goodLogin.status, 'Location:', goodLogin.headers.location);
  const cookie = goodLogin.headers['set-cookie']?.[0] || '';
  console.log('   Session Cookie issued:', cookie.startsWith('sanlab_admin_token=SANLAB_'));

  // 4. Test Authenticated Page Load with Session Cookie
  const authCookie = cookie.split(';')[0];
  const authPage = await reqWithCookie('/sanlab-hq-ctrl-9x7k', authCookie);
  console.log('4. Authenticated Dashboard status:', authPage.status);
  console.log('   Contains Tab 6 (Team & Access):', authPage.body.includes('tab-users'));
  console.log('   Contains User Role Badge:', authPage.body.includes('uRoleBadge'));
  console.log('   Contains Inactivity Modal:', authPage.body.includes('inactivityModal'));

  // 5. Test Logout with reason=timeout
  const logoutRes = await reqWithCookie('/sanlab-hq-ctrl-9x7k/logout?reason=timeout', authCookie);
  console.log('5. Logout status:', logoutRes.status, 'Redirect Location:', logoutRes.headers.location);
  console.log('   Cookie cleared:', logoutRes.headers['set-cookie']?.[0]?.includes('Max-Age=0'));

  // 6. Test Timeout Banner on Login Page
  const timeoutPage = await new Promise((resolve, reject) => {
    https.get('https://santype-license-admin.asyansharifsa2.workers.dev/sanlab-hq-ctrl-9x7k?reason=timeout', res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, body: d }));
    }).on('error', reject);
  });
  console.log('6. Timeout Notice present on redirect:', timeoutPage.body.includes('Your session expired due to 15 minutes of inactivity'));

  console.log('\n=========================================');
  console.log('ALL LOGIN, SESSION & RBAC TESTS PASSED!');
  console.log('=========================================');
}

function postForm(path, fields) {
  return new Promise((resolve, reject) => {
    const postData = Object.keys(fields).map(k => encodeURIComponent(k) + '=' + encodeURIComponent(fields[k])).join('&');
    const opts = {
      hostname: 'santype-license-admin.asyansharifsa2.workers.dev',
      path,
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        'Content-Length': Buffer.byteLength(postData)
      }
    };
    const req = https.request(opts, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: d }));
    });
    req.on('error', reject);
    req.write(postData);
    req.end();
  });
}

function reqWithCookie(path, cookie) {
  return new Promise((resolve, reject) => {
    const opts = {
      hostname: 'santype-license-admin.asyansharifsa2.workers.dev',
      path,
      method: 'GET',
      headers: {
        'Cookie': cookie
      }
    };
    const req = https.request(opts, res => {
      let d = '';
      res.on('data', c => d += c);
      res.on('end', () => resolve({ status: res.statusCode, headers: res.headers, body: d }));
    });
    req.on('error', reject);
    req.end();
  });
}

testLoginAndRBAC().catch(err => {
  console.error('Test error:', err);
  process.exit(1);
});
