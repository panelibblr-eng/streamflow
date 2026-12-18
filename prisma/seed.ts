import { PrismaClient } from '@prisma/client'
import { hash } from 'bcryptjs'

const prisma = new PrismaClient()

async function main() {
  const hashedPassword = await hash('admin123', 12)
  await prisma.user.upsert({
    where: { email: 'admin@streamflow.com' },
    update: {},
    create: {
      email: 'admin@streamflow.com',
      name: 'Admin User',
      passwordHash: hashedPassword,
      role: 'ADMIN',
      backupCodes: JSON.stringify(['12345678', '87654321']),
    },
  })

  // Create default category
  const category = await prisma.category.upsert({
    where: { slug: 'action' },
    update: {},
    create: {
      name: 'Action',
      slug: 'action',
      description: 'Action-packed movies and series',
    },
  })

  // Create a sample movie
  await prisma.video.upsert({
    where: { slug: 'cyber-pulse' },
    update: {},
    create: {
      title: 'Cyber Pulse',
      slug: 'cyber-pulse',
      description: 'In a futuristic metropolis, a high-stakes hacker uncovers a digital conspiracy.',
      quality: JSON.stringify(['HD', '4K']),
      tags: JSON.stringify(['action', 'sci-fi', 'cyberpunk']),
      categoryId: category.id,
      status: 'PUBLISHED',
      isFeatured: true,
      isTrending: true,
    },
  })

  console.log('Database seeded successfully!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })