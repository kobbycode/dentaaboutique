const crypto = require('crypto');
const fs = require('fs');

const pk = "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQDpv9NdmHJRKddd\nYVOIEcPmnHiG/n1JH6RT0v5bxW97Jjvs8SbXmvLUmiT3TgXdlqrak6CFIZjFUsfi\noMvziyU4ui65JpjXrrXcG0m6qwG5L1Vr9MyakIy3/0vI4+6fxuVNGtKuQj/yXOWV\nOPqg2J9Bo6szinFqi6N19VtmuySzK8SlnapdkaW3AqiLjb5cE/Nx7+GPEfy+JS1L\nacTmYjKA5fRf8e91Sx0/HCSrLbQ4I66FypRd+m7KnH1aovdoSGUDPJGJYne0znuy\ngrn14Ziiq63xqcoGjJE++Y44GYR6kqeL3qJNZYsvvNxYIKDGYQN6SObXcq3H2uSt\nEH5MCCZvAgMBAAECggEAYWGIRhrnrUaYMZAFg8+a5K1VTTAis98Zz848J7F2Q0Dn\ngEvrGbG07ruVIO6BZRKK9WrBWhVoFvToz1KcBUd3500xf/NDg7+Ghj9cFQd/PU4p\n8ULYJqCH73PNd9D1rdzn1JqTIQP6rhbjkqpdR7tXhboQ7fUEURYBsHfab08R+A49\nFj08qqKrO8PRSJNkkdlBr+AH0HKdS6kz4XZIrw7QbKVpnA7Sny0OehPueuRQcpHO\nBZRO5dEMFrtEgcxLmF8w7HA5EHTLt6zicyFYV/9FoOkcxUhRH9VwfkFUxSxq7j2Y\nL2VSO6PMeRZ2/AALg90Xkh9GkcFIV7wunGt4FnLZ6QKBgQD2+vSsi0cSnaQyT0I+\nf0KvFiHKKKFDJKE9A8LSwjDGMd/YXvWAJpAC5oTErDJYODTEs+p2ULiganou9qG8\nrGL9IRNu+fi0KuX6C43tSKLlYa/H+jvkjeCxtFaZYM9h97rhcD3kr9d2twUiQ1be\nfpgPBx9mJ0J1+aHtbmRtEME9M9cSy9FvfHvcx2gMPkp1H5Dj4YaKufPRsAyon8Tf\nOaR4Gy2EnfRp+1ZnK0EOLwz3f9BIGrpty+PrcASIfxAdMVsproJCKo2sAoIOW1l2\nCOvcCCa/VCkt41qYoashIZ/Eq59h/dhXgXMGiPR+69lvERf2IclkOOPePCFiQtbq\nPmF2gKHA3QKBgQCZbAVn1dEdsE2abv/goN9EskPlN94NPojmxRpWIAl6ZOr/luV8\naPgWxSn+nlVb1fZ5pqXkP3qhM+OYnt6TvKZ1RgGzc5baHLfl3x2YJAIE6ezvFfP0\no2nMGhGdj7Tjz6cIedgI4m6/MSwAP8KLzioZU7xekc7ISH0dZ/D84lVKFwKBgBvx\n8qIeVCvMci35bmOOhITo2GjvZ10hJb8dIuozgEmGinVa5vlZVNSU+rLlTBm084HM\nfYpfTjaMKUiks7YYCbAmBlcrpuKPCL+DgejMC+QPifxf98gZBYr5vNrLTMPZqoVV\nSfYb/89P1rFn0FK0TO1BXo74coVJ3k4ASe+IIKAFAoGAKSNjYfiDZDm+pe70mn/5\n3lHvjLl5kWoGaRvY6Daw1DGYtJNKbFzlwyJMUdUk37QYW9QWzUpMFM+232sm9CKf\nngItXbLBaoHnUDXWGjdEl88P0AcXo/cBjiGxe4sJ4s0lDx6cRTl5pcRmJSYKLGYC\nq0Vs300C01F0z0F7DN3Q7Kg=\n-----END PRIVATE KEY-----\n";

console.log('Key length:', pk.length);

try {
  const k = crypto.createPrivateKey({ key: pk, format: 'pem' });
  console.log('SUCCESS! Key type:', k.asymmetricKeyType);
  console.log('Key size:', k.asymmetricKeySize);
} catch (e) {
  console.log('FAIL:', e.message.substring(0, 200));
}
