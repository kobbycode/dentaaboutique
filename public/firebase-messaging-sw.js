importScripts('https://www.gstatic.com/firebasejs/10.7.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyD1bPWZ-xXlRFeyX1FDGiy-KIyyVNzWWJs",
  authDomain: "boutique-f2fcb.firebaseapp.com",
  projectId: "boutique-f2fcb",
  storageBucket: "boutique-f2fcb.firebasestorage.app",
  messagingSenderId: "241092640816",
  appId: "1:241092640816:web:44e7040bc7e07730c5edf5",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification?.title || 'Dentaa\'s Heritage';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: 'https://res.cloudinary.com/dlu07cuqx/image/upload/v1783574754/IMG-20260703-WA0005_anelfa.jpg',
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
