importScripts('https://www.gstatic.com/firebasejs/10.7.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.7.2/firebase-messaging-compat.js');

firebase.initializeApp({
  apiKey: "AIzaSyB7uA9Xu5KpTNhAF2N7Z7Z7Z7Z7Z7Z7Z7Z7Z",
  authDomain: "dentaahs-heritage.firebaseapp.com",
  projectId: "dentaahs-heritage",
  storageBucket: "dentaahs-heritage.appspot.com",
  messagingSenderId: "1079623444804",
  appId: "1:1079623444804:web:6b2d7e7e7e7e7e7e7e7e7e",
});

const messaging = firebase.messaging();

messaging.onBackgroundMessage((payload) => {
  const notificationTitle = payload.notification?.title || 'Dentaa\'s Heritage';
  const notificationOptions = {
    body: payload.notification?.body || '',
    icon: '/logo.png',
  };

  self.registration.showNotification(notificationTitle, notificationOptions);
});
