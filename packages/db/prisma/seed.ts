import { PrismaClient, Role, OrderStatus } from '@prisma/client';

const prisma = new PrismaClient();

// Pre-hashed passwords using bcrypt (12 rounds)
// Admin123! -> $2b$12$lCI9Wy9Ei2ea/UDYngu1uu2nKnPVVA2nH3kmA2WJqCExyUaT6jTxm
const ADMIN_PASSWORD_HASH = '$2b$12$lCI9Wy9Ei2ea/UDYngu1uu2nKnPVVA2nH3kmA2WJqCExyUaT6jTxm';
// User123! -> $2b$12$NTv/eTMjhByX1YpuguEEQ.iWv31YGGZkwFE2rh2/iq.0spPYU2IqG
const CUSTOMER_PASSWORD_HASH = '$2b$12$NTv/eTMjhByX1YpuguEEQ.iWv31YGGZkwFE2rh2/iq.0spPYU2IqG';

async function main() {
  console.log('Seeding database...');

  // Clean existing database records
  await prisma.review.deleteMany();
  await prisma.cartItem.deleteMany();
  await prisma.cart.deleteMany();
  await prisma.orderItem.deleteMany();
  await prisma.order.deleteMany();
  await prisma.product.deleteMany();
  await prisma.user.deleteMany();

  // 1. Create Users
  const admin = await prisma.user.create({
    data: {
      name: 'Store Admin',
      email: 'admin@store.com',
      passwordHash: ADMIN_PASSWORD_HASH,
      role: Role.ADMIN,
    },
  });

  const customer = await prisma.user.create({
    data: {
      name: 'John Doe',
      email: 'user@store.com',
      passwordHash: CUSTOMER_PASSWORD_HASH,
      role: Role.CUSTOMER,
    },
  });

  // Create empty carts for both users
  await prisma.cart.create({ data: { userId: admin.id } });
  await prisma.cart.create({ data: { userId: customer.id } });

  console.log('Users and carts created.');

  // 2. Create Products
  const productsData = [
    // Electronics / Phones
    {
      name: 'SuperPhone X1',
      slug: 'superphone-x1',
      description: 'Premium smartphone with 120Hz OLED screen, 12GB RAM, 256GB storage, and a revolutionary triple-lens camera system.',
      price: 999.99,
      stock: 50,
      category: 'electronics/phones',
      images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Smart Watch Series 5',
      slug: 'smart-watch-series-5',
      description: 'Fitness tracker smartwatch featuring an always-on Retina display, ECG monitor, fall detection, and built-in GPS.',
      price: 349.99,
      stock: 35,
      category: 'electronics/phones',
      images: ['https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Electronics / Headphones
    {
      name: 'NoiseCancelling Headphones',
      slug: 'noisecancelling-headphones',
      description: 'Wireless over-ear headphones featuring industry-leading active noise cancellation, 40-hour battery life, and high-fidelity sound.',
      price: 299.99,
      stock: 30,
      category: 'electronics/headphones',
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'True Wireless Earbuds',
      slug: 'true-wireless-earbuds',
      description: 'Compact bluetooth earbuds with sweat-resistance, dynamic bass boost, smart touch controls, and 24 hours total battery life with case.',
      price: 89.99,
      stock: 60,
      category: 'electronics/headphones',
      images: ['https://images.unsplash.com/photo-1590658268037-6bf12165a8df?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Electronics / Laptops
    {
      name: 'UltraBook 15',
      slug: 'ultrabook-15',
      description: 'Ultra-thin laptop with an Intel i7 processor, 16GB RAM, 512GB NVMe SSD, and an all-day battery in a sleek aluminum chassis.',
      price: 1299.99,
      stock: 20,
      category: 'electronics/laptops',
      images: ['https://images.unsplash.com/photo-1496181130204-7552cc14ac1a?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },

    // Clothing / Men / Shirts
    {
      name: 'Premium Cotton T-Shirt',
      slug: 'premium-cotton-t-shirt',
      description: 'Minimalist crewneck t-shirt crafted from ultra-soft 100% organic combed cotton. Pre-shrunk and built to last.',
      price: 24.99,
      stock: 200,
      category: 'clothing/men/shirts',
      images: ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Casual Linen Shirt',
      slug: 'casual-linen-shirt',
      description: 'Breathable linen-blend casual button-down shirt. Perfect for warm weather or layering.',
      price: 44.99,
      stock: 80,
      category: 'clothing/men/shirts',
      images: ['https://images.unsplash.com/photo-1596755094514-f87e34085b2c?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Clothing / Men / Sweaters
    {
      name: 'Classic Denim Jacket',
      slug: 'classic-denim-jacket',
      description: 'Timeless denim jacket made from 100% heavy cotton denim, featuring a button closure, chest pockets, and a comfortable relaxed fit.',
      price: 79.99,
      stock: 100,
      category: 'clothing/men/sweaters',
      images: ['https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Knit Crewneck Sweater',
      slug: 'knit-crewneck-sweater',
      description: 'Cozy medium-weight crewneck sweater knit from a soft wool blend, featuring ribbed cuffs and hem.',
      price: 59.99,
      stock: 90,
      category: 'clothing/men/sweaters',
      images: ['https://images.unsplash.com/photo-1614975058789-41316d0e2e9c?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Clothing / Men / Shoes
    {
      name: 'Waterproof Trail Runners',
      slug: 'waterproof-trail-runners',
      description: 'All-weather running sneakers featuring a waterproof Gore-Tex membrane, rugged lug outsole, and responsive cushioning.',
      price: 120.00,
      stock: 75,
      category: 'clothing/men/shoes',
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Minimalist White Sneakers',
      slug: 'minimalist-white-sneakers',
      description: 'Clean, low-top sneakers constructed with full-grain calfskin leather, margom rubber soles, and calfskin lining.',
      price: 149.99,
      stock: 45,
      category: 'clothing/men/shoes',
      images: ['https://images.unsplash.com/photo-1549298916-b41d501d3772?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },

    // Clothing / Women / Dresses
    {
      name: 'Floral Summer Dress',
      slug: 'floral-summer-dress',
      description: 'Lightweight A-line dress in a vibrant floral print, featuring adjustable spaghetti straps and a flowing skirt.',
      price: 49.99,
      stock: 85,
      category: 'clothing/women/dresses',
      images: ['https://images.unsplash.com/photo-1572804013309-59a88b7e92f1?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Elegant Evening Gown',
      slug: 'elegant-evening-gown',
      description: 'Stunning floor-length satin wrap gown with a deep V-neckline and elegant side slit. Ideal for formal events.',
      price: 189.99,
      stock: 25,
      category: 'clothing/women/dresses',
      images: ['https://images.unsplash.com/photo-1566174053879-31528523f8ae?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Clothing / Women / Shoes
    {
      name: 'Leather Chelsea Boots',
      slug: 'leather-chelsea-boots',
      description: 'Classic water-resistant leather Chelsea boots with elastic side gores and pull tabs for easy slip-on wear.',
      price: 135.00,
      stock: 40,
      category: 'clothing/women/shoes',
      images: ['https://images.unsplash.com/photo-1608256246200-53e635b5b65f?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Strappy Sandal Heels',
      slug: 'strappy-sandal-heels',
      description: 'Chic open-toe high-heel sandals featuring thin crossover ankle straps and a comfortable block heel.',
      price: 85.00,
      stock: 50,
      category: 'clothing/women/shoes',
      images: ['https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Clothing / Women / Tops
    {
      name: 'Silk Button-Down Blouse',
      slug: 'silk-button-down-blouse',
      description: 'Luxury silk button-down blouse with a relaxed silhouette and structured collar. Drapes beautifully.',
      price: 110.00,
      stock: 35,
      category: 'clothing/women/tops',
      images: ['https://images.unsplash.com/photo-1534126511673-b6899657816a?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },

    // Books / Textbooks
    {
      name: 'Introduction to Algorithms',
      slug: 'introduction-to-algorithms',
      description: 'The definitive textbook on computer algorithms, covering a broad range of algorithms in depth, yet making their design accessible.',
      price: 85.00,
      stock: 15,
      category: 'books/textbooks',
      images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Books / Fiction
    {
      name: 'The Great Gatsby',
      slug: 'the-great-gatsby',
      description: 'The 1925 classic novel by F. Scott Fitzgerald, exploring themes of wealth, love, obsession, and the disillusionment of the American Dream.',
      price: 14.99,
      stock: 120,
      category: 'books/fiction',
      images: ['https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Books / Self-Help
    {
      name: 'Atomic Habits',
      slug: 'atomic-habits',
      description: 'An easy & proven way to build good habits & break bad ones, packed with actionable strategies from behavioral science.',
      price: 21.99,
      stock: 90,
      category: 'books/self-help',
      images: ['https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },

    // Home / Furniture
    {
      name: 'Ergonomic Office Chair',
      slug: 'ergonomic-office-chair',
      description: 'Professional high-back office chair with adjustable lumbar support, 3D armrests, tilt mechanism, and breathable mesh back.',
      price: 249.99,
      stock: 10,
      category: 'home/furniture',
      images: ['https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Home / Lighting
    {
      name: 'Smart LED Desk Lamp',
      slug: 'smart-led-desk-lamp',
      description: 'Eye-caring LED desk lamp with 5 color modes, 10 brightness levels, a built-in USB charging port, and a wireless charging pad.',
      price: 45.99,
      stock: 40,
      category: 'home/lighting',
      images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Home / Accessories
    {
      name: 'Stainless Water Bottle',
      slug: 'stainless-water-bottle',
      description: 'Double-walled vacuum insulated water bottle made from 18/8 food-grade stainless steel. Keeps drinks cold for 24h or hot for 12h.',
      price: 29.99,
      stock: 150,
      category: 'home/accessories',
      images: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
  ];

  const createdProducts = [];
  for (const prod of productsData) {
    const created = await prisma.product.create({
      data: prod,
    });
    createdProducts.push(created);
  }

  console.log(`${createdProducts.length} products seeded.`);

  // 3. Create Sample Orders
  const phone = createdProducts.find(p => p.slug === 'superphone-x1')!;
  const shirt = createdProducts.find(p => p.slug === 'premium-cotton-t-shirt')!;
  const lamp = createdProducts.find(p => p.slug === 'smart-led-desk-lamp')!;
  const habitsBook = createdProducts.find(p => p.slug === 'atomic-habits')!;

  // Order 1: PENDING (User has 1 SuperPhone X1)
  const order1 = await prisma.order.create({
    data: {
      userId: customer.id,
      status: OrderStatus.PENDING,
      total: phone.price,
      items: {
        create: {
          productId: phone.id,
          quantity: 1,
          priceAtTime: phone.price,
        },
      },
    },
  });

  // Order 2: SHIPPED (User has 1 Shirt and 1 Lamp)
  const order2 = await prisma.order.create({
    data: {
      userId: customer.id,
      status: OrderStatus.SHIPPED,
      total: shirt.price + lamp.price,
      items: {
        createMany: {
          data: [
            { productId: shirt.id, quantity: 1, priceAtTime: shirt.price },
            { productId: lamp.id, quantity: 1, priceAtTime: lamp.price },
          ],
        },
      },
    },
  });

  // Order 3: DELIVERED (User has 1 Atomic Habits book)
  const order3 = await prisma.order.create({
    data: {
      userId: customer.id,
      status: OrderStatus.DELIVERED,
      total: habitsBook.price,
      items: {
        create: {
          productId: habitsBook.id,
          quantity: 1,
          priceAtTime: habitsBook.price,
        },
      },
    },
  });

  // Since Order 3 is DELIVERED, let's create a review for Atomic Habits by the customer
  await prisma.review.create({
    data: {
      productId: habitsBook.id,
      userId: customer.id,
      rating: 5,
      comment: 'This book completely changed my daily routine! High-quality advice backed by science. Highly recommend to everyone.',
    },
  });

  console.log('Sample orders and reviews seeded.');
  console.log('Database seeding completed successfully!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
