const CONFIG = {
  // Replace with your deployed Google Apps Script Web App URL
  GAS_WEB_APP_URL: 'https://script.google.com/macros/s/AKfycbyvhGH0GgSSQu4197SJNtZFezJrs0xYv8MzB-5YKwHNQpqPVmEIPq0yTV1BPsb_IJLBMg/exec',
  VERCEL_CHAT_API: '/api/chat',
  VERCEL_CHECKOUT_API: '/api/checkout'
};

// Fallback catalog ensures instant rendering even before GAS responds
const FALLBACK_PRODUCTS = [
  {
    id: 'ube-01',
    name: 'Ube Halaya Velvet Cake',
    price: 38.00,
    category: 'Cakes',
    description: 'Three layers of moist purple yam sponge filled with house-made creamy ube halaya and whipped mascarpone frosting.',
    image: 'https://images.unsplash.com/photo-1578985545062-69928b1d9587?auto=format&fit=crop&w=600&q=80',
    badge: 'Bestseller'
  },
  {
    id: 'ube-02',
    name: 'Ube Macapuno Cloud Cupcakes (Box of 6)',
    price: 24.00,
    category: 'Cupcakes',
    description: 'Fluffy ube cupcakes crowned with pastel violet buttercream swirls and sweet coconut macapuno strings.',
    image: 'https://images.unsplash.com/photo-1587668178277-295251f900ce?auto=format&fit=crop&w=600&q=80',
    badge: 'Fan Favorite'
  },
  {
    id: 'ube-03',
    name: 'Creamy Ube White Chocolate Fudge',
    price: 18.50,
    category: 'Fudge',
    description: 'Rich, melt-in-your-mouth purple yam fudge swirled with velvety Belgian white chocolate and toasted coconut flakes.',
    image: 'https://images.unsplash.com/photo-1548848221-0c2e497ed557?auto=format&fit=crop&w=600&q=80',
    badge: 'Gluten-Free'
  },
  {
    id: 'ube-04',
    name: 'Ube Crinkle Cookies (Dozen)',
    price: 21.00,
    category: 'Cookies',
    description: 'Soft, fudgy purple yam cookies rolled in powdered sugar for a delicate crackled crust and chewy center.',
    image: 'https://images.unsplash.com/photo-1499636136210-6f4ee915583e?auto=format&fit=crop&w=600&q=80',
    badge: 'New'
  },
  {
    id: 'ube-05',
    name: 'Ube Basque Burnt Cheesecake',
    price: 42.00,
    category: 'Cheesecakes',
    description: 'Caramelized, crustless Spanish-style cheesecake infused with roasted purple yam for a rich, custard-like heart.',
    image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?auto=format&fit=crop&w=600&q=80',
    badge: 'Limited'
  }
];