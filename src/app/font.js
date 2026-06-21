import localFont from 'next/font/local';
import { Inter as InterGoogle } from '@next/font/google';

// Load Inter from Google with swap display to avoid FOIT/FOUT
export const Inter = InterGoogle({
  subsets: ['latin'],
  display: 'swap',
  weight: ['400', '500', '600', '700'],
});

// Example of loading a local custom font (optional)
export const CustomFont = localFont({
  src: '../public/fonts/CustomFont.woff2', // adjust path if needed
  style: 'normal',
  weight: '400',
  display: 'swap',
});
