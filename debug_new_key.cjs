const crypto = require('crypto');
const fs = require('fs');

// Write key to file for examination
const pk = `-----BEGIN PRIVATE KEY-----
MIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDpv9NdmHJRKddd
YVOIEcPmnHiG/n1JH6RT0v5bxW97Jjvs8SbXmvLUmiT3TgXdlqrak6CFIZjFUsfi
oMvziyU4ui65JpjXrrXcG0m6qwG5L1Vr9MyakIy3/0vI4+6fxuVNGtKuQj/yXOWV
OPqg2J9Bo6szinFqi6N19VtmuySzK8SlnapdkaW3AqiLjb5cE/Nx7+GPEfy+JS1L
acTmYjKA5fRf8e91Sx0/HCSrLbQ4I66FypRd+m7KnH1aovdoSGUDPJGJYne0znuy
grn14Ziiq63xqcoGjJE++Y44GYR6kqeL3qJNZYsvvNxYIKDGYQN6SObXcq3H2uSt
EH5MCCZvAgMBAAECggEAYWGIRhrnrUaYMZAFg8+a5K1VTTAis98Zz848J7F2Q0Dn
gEvrGbG07ruVIO6BZRKK9WrBWhVoFvToz1KcBUd3500xf/NDg7+Ghj9cFQd/PU4p
8ULYJqCH73PNd9D1rdzn1JqTIQP6rhbjkqpdR7tXhboQ7fUEURYBsHfab08R+A49
Fj08qqKrO8PRSJNkkdlBr+AH0HKdS6kz4XZIrw7QbKVpnA7Sny0OehPueuRQcpHO
BZRO5dEMFrtEgcxLmF8w7HA5EHTLt6zicyFYV/9FoOkcxUhRH9VwfkFUxSxq7j2Y
L2VSO6PMeRZ2/AALg90Xkh9GkcFIV7wunGt4FnLZ6QKBgQD2+vSsi0cSnaQyT0I+
f0KvFiHKKKFDJKE9A8LSwjDGMd/YXvWAJpAC5oTErDJYODTEs+p2ULiganou9qG8
rGL9IRNu+fi0KuX6C43tSKLlYa/H+jvkjeCxtFaZYM9h97rhcD3kr9d2twUiQ1be
fpgPBx9mJ0J1+aHtbmRtEME9M9cSy9FvfHvcx2gMPkp1H5Dj4YaKufPRsAyon8Tf
OaR4Gy2EnfRp+1ZnK0EOLwz3f9BIGrpty+PrcASIfxAdMVsproJCKo2sAoIOW1l2
COvcCCa/VCkt41qYoashIZ/Eq59h/dhXgXMGiPR+69lvERf2IclkOOPePCFiQtbq
PmF2gKHA3QKBgQCZbAVn1dEdsE2abv/goN9EskPlN94NPojmxRpWIAl6ZOr/luV8
aPgWxSn+nlVb1fZ5pqXkP3qhM+OYnt6TvKZ1RgGzc5baHLfl3x2YJAIE6ezvFfP0
o2nMGhGdj7Tjz6cIedgI4m6/MSwAP8KLzioZU7xekc7ISH0dZ/D84lVKFwKBgBvx
8qIeVCvMci35bmOOhITo2GjvZ10hJb8dIuozgEmGinVa5vlZVNSU+rLlTBm084HM
fYpfTjaMKUiks7YYCbAmBlcrpuKPCL+DgejMC+QPifxf98gZBYr5vNrLTMPZqoVV
SfYb/89P1rFn0FK0TO1BXo74coVJ3k4ASe+IIKAFAoGAKSNjYfiDZDm+pe70mn/5
3lHvjLl5kWoGaRvY6Daw1DGYtJNKbFzlwyJMUdUk37QYW9QWzUpMFM+232sm9CKf
ngItXbLBaoHnUDXWGjdEl88P0AcXo/cBjiGxe4sJ4s0lDx6cRTl5pcRmJSYKLGYC
q0Vs300C01F0z0F7DN3Q7Kg=
-----END PRIVATE KEY-----`;

fs.writeFileSync('new_key.pem', pk);
console.log('Written file size:', fs.statSync('new_key.pem').size);

// Read back
const readBack = fs.readFileSync('new_key.pem', 'utf8');
console.log('Read back length:', readBack.length);
console.log('First line:', readBack.split('\n')[0]);
console.log('Last line:', readBack.trim().split('\n').pop());

const parts = readBack.split('-----');
const b64 = parts[2].replace(/\n/g, '').replace(/\r/g, '');
console.log('B64 length:', b64.length);
const der = Buffer.from(b64, 'base64');
console.log('DER length:', der.length);
console.log('DER hex start:', der.slice(0, 6).toString('hex').toUpperCase());

try {
  const k = crypto.createPrivateKey({ key: readBack, format: 'pem' });
  console.log('SUCCESS! Key type:', k.asymmetricKeyType);
} catch (e) {
  console.log('FAIL:', e.message.substring(0, 200));
  // Let's see more detail
  console.log('Full error:', e.message);
}
