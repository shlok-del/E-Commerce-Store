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
    // Electronics
    {
      name: 'SuperPhone X1',
      slug: 'superphone-x1',
      description: 'Premium smartphone with 120Hz OLED screen, 12GB RAM, 256GB storage, and a revolutionary triple-lens camera system.',
      price: 999.99,
      stock: 50,
      category: 'Electronics',
      images: ['https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'NoiseCancelling Headphones',
      slug: 'noisecancelling-headphones',
      description: 'Wireless over-ear headphones featuring industry-leading active noise cancellation, 40-hour battery life, and high-fidelity sound.',
      price: 299.99,
      stock: 30,
      category: 'Electronics',
      images: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'UltraBook 15',
      slug: 'ultrabook-15',
      description: 'Ultra-thin laptop with an Intel i7 processor, 16GB RAM, 512GB NVMe SSD, and an all-day battery in a sleek aluminum chassis.',
      price: 1299.99,
      stock: 20,
      category: 'Electronics',
      images: ['https://images.unsplash.com/photo-1496181130204-7552cc14ac1a?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Clothing
    {
      name: 'Classic Denim Jacket',
      slug: 'classic-denim-jacket',
      description: 'Timeless denim jacket made from 100% heavy cotton denim, featuring a button closure, chest pockets, and a comfortable relaxed fit.',
      price: 79.99,
      stock: 100,
      category: 'Clothing',
      images: ['https://images.unsplash.com/photo-1576995853123-5a10305d93c0?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Premium Cotton T-Shirt',
      slug: 'premium-cotton-t-shirt',
      description: 'Minimalist crewneck t-shirt crafted from ultra-soft 100% organic combed cotton. Pre-shrunk and built to last.',
      price: 24.99,
      stock: 200,
      category: 'Clothing',
      images: ['https://images.unsplash.com/photo-1521572267360-ee0c2909d518?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Waterproof Trail Runners',
      slug: 'waterproof-trail-runners',
      description: 'All-weather running sneakers featuring a waterproof Gore-Tex membrane, rugged lug outsole, and responsive cushioning.',
      price: 120.00,
      stock: 75,
      category: 'Clothing',
      images: ['https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Books
    {
      name: 'Introduction to Algorithms',
      slug: 'introduction-to-algorithms',
      description: 'The definitive textbook on computer algorithms, covering a broad range of algorithms in depth, yet making their design accessible.',
      price: 85.00,
      stock: 15,
      category: 'Books',
      images: ['https://images.unsplash.com/photo-1544716278-ca5e3f4abd8c?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'The Great Gatsby',
      slug: 'the-great-gatsby',
      description: 'The 1925 classic novel by F. Scott Fitzgerald, exploring themes of wealth, love, obsession, and the disillusionment of the American Dream.',
      price: 14.99,
      stock: 120,
      category: 'Books',
      images: ['https://images.unsplash.com/photo-1543002588-bfa74002ed7e?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Atomic Habits',
      slug: 'atomic-habits',
      description: 'An easy & proven way to build good habits & break bad ones, packed with actionable strategies from behavioral science.',
      price: 21.99,
      stock: 90,
      category: 'Books',
      images: ['https://images.unsplash.com/photo-1589829085413-56de8ae18c73?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    // Home
    {
      name: 'Ergonomic Office Chair',
      slug: 'ergonomic-office-chair',
      description: 'Professional high-back office chair with adjustable lumbar support, 3D armrests, tilt mechanism, and breathable mesh back.',
      price: 249.99,
      stock: 10,
      category: 'Home',
      images: ['https://images.unsplash.com/photo-1505797149-43b0069ec26b?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Smart LED Desk Lamp',
      slug: 'smart-led-desk-lamp',
      description: 'Eye-caring LED desk lamp with 5 color modes, 10 brightness levels, a built-in USB charging port, and a wireless charging pad.',
      price: 45.99,
      stock: 40,
      category: 'Home',
      images: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=600&auto=format&fit=crop&q=80'],
      isActive: true,
    },
    {
      name: 'Stainless Water Bottle',
      slug: 'stainless-water-bottle',
      description: 'Double-walled vacuum insulated water bottle made from 18/8 food-grade stainless steel. Keeps drinks cold for 24h or hot for 12h.',
      price: 29.99,
      stock: 150,
      category: 'Home',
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
