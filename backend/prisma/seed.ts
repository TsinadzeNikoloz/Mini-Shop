import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

const image = (slug: string) => `https://picsum.photos/seed/${slug}/600/400`;

// Two products are deliberately limited: "Limited Edition Poster" has stock 1
// (handy for demoing the last-unit race) and "Vintage Camera Strap" is sold out.
const products = [
	{
		name: 'Wireless Headphones',
		description: 'Over-ear Bluetooth headphones with 30 hours of battery life.',
		priceCents: 8999,
		stock: 25,
		imageUrl: image('headphones'),
	},
	{
		name: 'Mechanical Keyboard',
		description: 'Compact 75% keyboard with hot-swappable tactile switches.',
		priceCents: 11999,
		stock: 15,
		imageUrl: image('keyboard'),
	},
	{
		name: 'Ergonomic Mouse',
		description: 'Vertical mouse that keeps your wrist in a neutral position.',
		priceCents: 4599,
		stock: 40,
		imageUrl: image('mouse'),
	},
	{
		name: 'USB-C Hub',
		description: '7-in-1 hub with HDMI, SD card reader and 100W pass-through.',
		priceCents: 3999,
		stock: 60,
		imageUrl: image('usb-hub'),
	},
	{
		name: 'Laptop Stand',
		description: 'Foldable aluminium stand with six height settings.',
		priceCents: 2999,
		stock: 50,
		imageUrl: image('laptop-stand'),
	},
	{
		name: 'Desk Lamp',
		description: 'LED lamp with adjustable colour temperature and a USB port.',
		priceCents: 3499,
		stock: 30,
		imageUrl: image('desk-lamp'),
	},
	{
		name: 'Notebook Set',
		description: 'Three dotted A5 notebooks with lay-flat binding.',
		priceCents: 1299,
		stock: 100,
		imageUrl: image('notebooks'),
	},
	{
		name: 'Stainless Water Bottle',
		description: 'Insulated 750 ml bottle that keeps drinks cold for 24 hours.',
		priceCents: 1999,
		stock: 80,
		imageUrl: image('bottle'),
	},
	{
		name: 'Canvas Backpack',
		description: 'Water-resistant 20 L backpack with a padded laptop sleeve.',
		priceCents: 6499,
		stock: 20,
		imageUrl: image('backpack'),
	},
	{
		name: 'Portable Speaker',
		description: 'Pocket-sized speaker with 12 hours of playtime, IPX7 rated.',
		priceCents: 5499,
		stock: 35,
		imageUrl: image('speaker'),
	},
	{
		name: 'Limited Edition Poster',
		description: 'Signed art print, numbered and available as a single copy.',
		priceCents: 7500,
		stock: 1,
		imageUrl: image('poster'),
	},
	{
		name: 'Vintage Camera Strap',
		description: 'Hand-stitched leather strap. Currently sold out.',
		priceCents: 2499,
		stock: 0,
		imageUrl: image('strap'),
	},
];

// Resets the catalog: orders go first because order_items reference products
await prisma.$transaction([
	prisma.orderItem.deleteMany(),
	prisma.order.deleteMany(),
	prisma.product.deleteMany(),
	prisma.product.createMany({ data: products }),
]);

console.log(`Seeded ${products.length} products`);

await prisma.$disconnect();
