import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  const videos = await prisma.video.findMany({
    select: {
      title: true,
      slug: true,
      thumbnailUrl: true,
      backdropUrl: true
    }
  })
  console.log(JSON.stringify(videos, null, 2))
}

main()
  .finally(async () => {
    await prisma.$disconnect()
  })