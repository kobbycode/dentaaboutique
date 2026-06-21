export const socialLinks = [
  {
    name: 'Instagram',
    href: process.env.NEXT_PUBLIC_SOCIAL_INSTAGRAM || '',
    icon: 'instagram',
  },
  {
    name: 'YouTube',
    href: process.env.NEXT_PUBLIC_SOCIAL_YOUTUBE || '',
    icon: 'youtube',
  },
  {
    name: 'Pinterest',
    href: process.env.NEXT_PUBLIC_SOCIAL_PINTEREST || '',
    icon: 'pinterest',
  },
  {
    name: 'Facebook',
    href: process.env.NEXT_PUBLIC_SOCIAL_FACEBOOK || '',
    icon: 'facebook',
  },
  {
    name: 'TikTok',
    href: process.env.NEXT_PUBLIC_SOCIAL_TIKTOK || '',
    icon: 'tiktok',
  },
  {
    name: 'X / Twitter',
    href: process.env.NEXT_PUBLIC_SOCIAL_TWITTER || '',
    icon: 'twitter',
  },
].filter((s) => s.href);
