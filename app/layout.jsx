import '../src/style.css';
import '../src/details.css';
import '../src/forms.css';
import '../src/motion.css';
import '../src/features.css';
import '../src/noolam.css';
import '../src/accordion.css';
import '../src/scroll-story.css';

export const metadata = {
  title: 'Mahalaxmi — Made for your moments',
  description: 'Discover heirloom sarees and thoughtfully chosen jewellery at Mahalaxmi — modern Indian elegance, made to be treasured.',
  openGraph: {
    title: 'Mahalaxmi — Made for your moments',
    description: 'Heirloom sarees and jewellery for all the moments that become yours.',
    type: 'website',
  },
};

export default function RootLayout({ children }) {
  return <html lang="en">
    <head>
      <meta name="theme-color" content="#f8f5ef" />
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
      <link href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,600;0,700;1,400&family=DM+Sans:wght@400;500;600;700&family=PT+Sans:wght@400;700&family=Playfair+Display:wght@400;500;600&family=Source+Code+Pro:wght@500&display=swap" rel="stylesheet" />
    </head>
    <body>{children}</body>
  </html>;
}
