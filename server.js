const express = require('express');
const fs = require('node:fs/promises');
const path = require('node:path');
const crypto = require('node:crypto');

const app = express();
const port = Number(process.env.PORT) || 3000;
const ordersFile = path.join(__dirname, '.data', 'orders.json');

app.use(express.json({ limit: '100kb' }));
app.use(express.static(__dirname, { dotfiles: 'ignore' }));

// Clearly identified demonstration listings. Prices are illustrative RWF amounts.
const products = [
  { id: 'phone-001', title: 'Infinix Smart 8, 64GB', category: 'Phones & Electronics', price: 119000, seller: 'Kigali Tech Hub', location: 'Kigali City', rating: 4.7, reviews: 86, delivery: '1–2 days', deliveryFee: 2000, stock: 12, verified: true, image: 'https://images.unsplash.com/photo-1598327105666-5b89351aff97?auto=format&fit=crop&w=700&q=80', description: 'A practical everyday smartphone with a large display and long-lasting battery. Example listing.' },
  { id: 'craft-001', title: 'Handwoven Agaseke basket', category: 'Local Crafts', price: 28000, seller: 'Imigongo & Weave Co.', location: 'Kigali City', rating: 4.9, reviews: 42, delivery: '1–2 days', deliveryFee: 1500, stock: 8, verified: true, image: 'https://images.unsplash.com/photo-1578500494198-246f612d3b3d?auto=format&fit=crop&w=700&q=80', description: 'Handwoven decorative basket made by a local artisan collective. Example listing.' },
  { id: 'coffee-001', title: 'Rwanda Bourbon coffee, 500g', category: 'Groceries', price: 12500, seller: 'Huye Mountain Coffee', location: 'Southern Province', rating: 4.8, reviews: 127, delivery: '2–4 days', deliveryFee: 2500, stock: 30, verified: true, image: 'https://images.unsplash.com/photo-1445116572660-236099ec97a0?auto=format&fit=crop&w=700&q=80', description: 'Locally sourced roasted coffee beans from the Southern Province. Example listing.' },
  { id: 'fashion-001', title: 'Kitenge everyday tote bag', category: 'Fashion', price: 18000, seller: 'Made in Rwanda Studio', location: 'Kigali City', rating: 4.6, reviews: 31, delivery: '1–3 days', deliveryFee: 1500, stock: 16, verified: true, image: 'https://images.unsplash.com/photo-1590874103328-eac38a683ce7?auto=format&fit=crop&w=700&q=80', description: 'Reusable tote featuring a bright African-print fabric. Example listing.' },
  { id: 'home-001', title: 'Woven table runner', category: 'Home & Kitchen', price: 22000, seller: 'Eastern Loom Cooperative', location: 'Eastern Province', rating: 4.5, reviews: 18, delivery: '2–4 days', deliveryFee: 2500, stock: 7, verified: false, image: 'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=700&q=80', description: 'Colorful handwoven table runner for a warm home. Example listing; seller not verified.' },
  { id: 'beauty-001', title: 'Shea butter skincare set', category: 'Beauty', price: 14500, seller: 'Umutima Naturals', location: 'Western Province', rating: 4.4, reviews: 23, delivery: '2–4 days', deliveryFee: 2500, stock: 14, verified: true, image: 'https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?auto=format&fit=crop&w=700&q=80', description: 'A simple locally made shea butter care set. Example listing.' },
  { id: 'school-001', title: 'Ruled exercise books, pack of 10', category: 'Books & School Supplies', price: 8500, seller: 'Amahoro School Supplies', location: 'Northern Province', rating: 4.3, reviews: 55, delivery: '2–5 days', deliveryFee: 3000, stock: 40, verified: true, image: 'https://images.unsplash.com/photo-1531346878377-a5be20888e57?auto=format&fit=crop&w=700&q=80', description: 'School exercise books suitable for everyday classroom use. Example listing.' },
  { id: 'agri-001', title: 'Heirloom bean seed pack', category: 'Agriculture', price: 6000, seller: 'Green Hills Farm Inputs', location: 'Eastern Province', rating: 4.6, reviews: 19, delivery: '2–5 days', deliveryFee: 2500, stock: 25, verified: false, image: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=700&q=80', description: 'Example smallholder seed listing. Confirm suitability with the seller before planting.' },
  { id: 'baby-001', title: 'Soft cotton baby blanket', category: 'Baby & Kids', price: 24000, seller: 'Little Imizi', location: 'Kigali City', rating: 4.8, reviews: 37, delivery: '1–2 days', deliveryFee: 2000, stock: 9, verified: true, image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?auto=format&fit=crop&w=700&q=80', description: 'Soft cotton blanket for little ones. Example listing.' }
];

const categories = [
  'Phones & Electronics', 'Fashion', 'Home & Kitchen', 'Beauty', 'Groceries',
  'Books & School Supplies', 'Baby & Kids', 'Agriculture', 'Local Crafts'
];

async function readOrders() {
  try {
    const contents = await fs.readFile(ordersFile, 'utf8');
    return JSON.parse(contents);
  } catch (error) {
    if (error.code === 'ENOENT') return [];
    throw error;
  }
}

async function saveOrders(orders) {
  await fs.mkdir(path.dirname(ordersFile), { recursive: true });
  const temporaryFile = `${ordersFile}.${process.pid}.tmp`;
  await fs.writeFile(temporaryFile, JSON.stringify(orders, null, 2));
  await fs.rename(temporaryFile, ordersFile);
}

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'Rwanda Shop demo API', payments: 'mock only' });
});

app.get('/api/categories', (_req, res) => res.json(categories));

app.get('/api/products', (req, res) => {
  const { q, category, location, minPrice, maxPrice, minRating, sort } = req.query;
  let results = [...products];
  if (q) {
    const term = String(q).trim().toLowerCase();
    results = results.filter((product) => `${product.title} ${product.category} ${product.seller} ${product.description}`.toLowerCase().includes(term));
  }
  if (category && category !== 'all') results = results.filter((product) => product.category.toLowerCase() === String(category).toLowerCase());
  if (location) results = results.filter((product) => product.location.toLowerCase().includes(String(location).toLowerCase()));
  if (minPrice !== undefined && Number.isFinite(Number(minPrice))) results = results.filter((product) => product.price >= Number(minPrice));
  if (maxPrice !== undefined && Number.isFinite(Number(maxPrice))) results = results.filter((product) => product.price <= Number(maxPrice));
  if (minRating !== undefined && Number.isFinite(Number(minRating))) results = results.filter((product) => product.rating >= Number(minRating));
  if (sort === 'price-asc') results.sort((a, b) => a.price - b.price);
  if (sort === 'rating') results.sort((a, b) => b.rating - a.rating);
  res.json({ items: results, count: results.length, currency: 'RWF', sampleData: true });
});

app.get('/api/products/:id', (req, res) => {
  const product = products.find((item) => item.id === req.params.id);
  if (!product) return res.status(404).json({ error: 'Product not found' });
  return res.json({ ...product, sampleData: true });
});

app.post('/api/orders', async (req, res, next) => {
  try {
    const { items, delivery, paymentMethod } = req.body || {};
    if (!Array.isArray(items) || items.length === 0 || items.length > 50) {
      return res.status(400).json({ error: 'Provide between 1 and 50 order items.' });
    }
    if (!delivery || !['province', 'district', 'sector', 'neighborhood'].every((field) => typeof delivery[field] === 'string' && delivery[field].trim())) {
      return res.status(400).json({ error: 'Delivery province, district, sector, and neighborhood are required.' });
    }
    const acceptedPayments = ['mobile-money-mock', 'card-mock', 'cash-on-delivery-mock'];
    if (!acceptedPayments.includes(paymentMethod)) {
      return res.status(400).json({ error: 'Choose a listed demo payment option.' });
    }

    const orderItems = [];
    for (const requested of items) {
      const product = products.find((item) => item.id === requested.productId);
      const quantity = Number(requested.quantity);
      if (!product || !Number.isInteger(quantity) || quantity < 1 || quantity > product.stock) {
        return res.status(400).json({ error: `Invalid product or quantity for ${requested.productId || 'item'}.` });
      }
      orderItems.push({ productId: product.id, title: product.title, quantity, unitPrice: product.price, lineTotal: product.price * quantity });
    }

    const subtotal = orderItems.reduce((sum, item) => sum + item.lineTotal, 0);
    const deliveryFee = 2500; // Example fee; production pricing must depend on destination and seller.
    const order = {
      id: `RW-${crypto.randomBytes(4).toString('hex').toUpperCase()}`,
      status: 'confirmed-demo',
      createdAt: new Date().toISOString(),
      items: orderItems,
      delivery: Object.fromEntries(['province', 'district', 'sector', 'neighborhood'].map((field) => [field, delivery[field].trim()])),
      paymentMethod,
      paymentStatus: 'not-processed-mock',
      subtotal,
      deliveryFee,
      total: subtotal + deliveryFee,
      currency: 'RWF',
      tracking: [{ status: 'Order received (demo)', at: new Date().toISOString() }],
      sampleData: true
    };
    const orders = await readOrders();
    orders.push(order);
    await saveOrders(orders);
    return res.status(201).json(order);
  } catch (error) {
    return next(error);
  }
});

app.get('/api/orders/:id', async (req, res, next) => {
  try {
    const order = (await readOrders()).find((item) => item.id === req.params.id);
    if (!order) return res.status(404).json({ error: 'Order not found' });
    return res.json(order);
  } catch (error) {
    return next(error);
  }
});

app.use('/api', (_req, res) => res.status(404).json({ error: 'API route not found' }));
app.use((error, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: 'Unexpected server error' });
});

app.listen(port, () => console.log(`Rwanda Shop demo running at http://localhost:${port}`));
