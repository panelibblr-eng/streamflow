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

  // Create categories
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'action' },
      update: {},
      create: { name: 'Action', slug: 'action', description: 'Action-packed movies and series' },
    }),
    prisma.category.upsert({
      where: { slug: 'drama' },
      update: {},
      create: { name: 'Drama', slug: 'drama', description: 'Compelling dramatic stories' },
    }),
    prisma.category.upsert({
      where: { slug: 'comedy' },
      update: {},
      create: { name: 'Comedy', slug: 'comedy', description: 'Laugh-out-loud entertainment' },
    }),
    prisma.category.upsert({
      where: { slug: 'thriller' },
      update: {},
      create: { name: 'Thriller', slug: 'thriller', description: 'Edge-of-your-seat suspense' },
    }),
    prisma.category.upsert({
      where: { slug: 'sci-fi' },
      update: {},
      create: { name: 'Sci-Fi', slug: 'sci-fi', description: 'Science fiction and fantasy' },
    }),
    prisma.category.upsert({
      where: { slug: 'horror' },
      update: {},
      create: { name: 'Horror', slug: 'horror', description: 'Chilling tales of terror' },
    }),
    prisma.category.upsert({
      where: { slug: 'documentary' },
      update: {},
      create: { name: 'Documentary', slug: 'documentary', description: 'Real stories, real impact' },
    }),
  ])

  const [action, drama, comedy, thriller, scifi, horror, documentary] = categories

  // Create sample movies
  await prisma.video.upsert({
    where: { slug: 'cyber-pulse' },
    update: {
      thumbnailUrl: '/cyber-pulse.jpg',
      backdropUrl: '/cyber-pulse-backdrop.jpg',
    },
    create: {
      title: 'Cyber Pulse',
      slug: 'cyber-pulse',
      description: 'In a futuristic metropolis, a high-stakes hacker uncovers a digital conspiracy that could change the world.',
      shortDescription: 'A hacker uncovers a digital conspiracy.',
      type: 'MOVIE',
      ageRating: 'TV_MA',
      releaseYear: 2024,
      releaseDate: new Date('2024-03-15'),
      duration: 128,
      thumbnailUrl: '/cyber-pulse.jpg',
      backdropUrl: '/cyber-pulse-backdrop.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      categoryId: scifi.id,
      tags: JSON.stringify(['action', 'sci-fi', 'cyberpunk', 'thriller']),
      quality: JSON.stringify(['4K', '1080p', '720p']),
      isExclusive: true,
      isFeatured: true,
      isTrending: true,
      status: 'PUBLISHED',
      averageRating: 9.2,
      ratingCount: 12500,
      viewCount: 1250000,
    },
  })

  await prisma.video.upsert({
    where: { slug: 'midnight-chronicles' },
    update: {
      thumbnailUrl: '/midnight-chronicles.jpg',
      backdropUrl: '/midnight-chronicles-backdrop.jpg',
    },
    create: {
      title: 'Midnight Chronicles',
      slug: 'midnight-chronicles',
      description: 'When the clock strikes twelve, ancient secrets awaken in a sleepy town. A journalist races against time to uncover the truth.',
      shortDescription: 'Ancient secrets awaken at midnight.',
      type: 'MOVIE',
      ageRating: 'R',
      releaseYear: 2024,
      releaseDate: new Date('2024-01-20'),
      duration: 142,
      thumbnailUrl: '/midnight-chronicles.jpg',
      backdropUrl: '/midnight-chronicles-backdrop.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      categoryId: thriller.id,
      tags: JSON.stringify(['thriller', 'mystery', 'supernatural']),
      quality: JSON.stringify(['4K', '1080p', '720p']),
      isExclusive: false,
      isFeatured: false,
      isTrending: true,
      status: 'PUBLISHED',
      averageRating: 8.7,
      ratingCount: 8900,
      viewCount: 890000,
    },
  })

  await prisma.video.upsert({
    where: { slug: 'stellar-horizon' },
    update: {
      thumbnailUrl: '/stellar-horizon.jpg',
      backdropUrl: '/stellar-horizon-backdrop.jpg',
    },
    create: {
      title: 'Stellar Horizon',
      slug: 'stellar-horizon',
      description: 'Humanity\'s first interstellar mission encounters an anomaly that challenges everything we know about the universe.',
      shortDescription: 'Interstellar mission encounters the unknown.',
      type: 'MOVIE',
      ageRating: 'PG13',
      releaseYear: 2023,
      releaseDate: new Date('2023-11-10'),
      duration: 156,
      thumbnailUrl: '/stellar-horizon.jpg',
      backdropUrl: '/stellar-horizon-backdrop.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      categoryId: scifi.id,
      tags: JSON.stringify(['sci-fi', 'space', 'adventure']),
      quality: JSON.stringify(['4K', '1080p', '720p']),
      isExclusive: true,
      isFeatured: false,
      isTrending: false,
      status: 'PUBLISHED',
      averageRating: 8.9,
      ratingCount: 21000,
      viewCount: 2100000,
    },
  })

  await prisma.video.upsert({
    where: { slug: 'laugh-factory' },
    update: {
      thumbnailUrl: '/laugh-factory.jpg',
      backdropUrl: '/laugh-factory-backdrop.jpg',
    },
    create: {
      title: 'Laugh Factory',
      slug: 'laugh-factory',
      description: 'A struggling comedian gets one last shot at stardom in this heartwarming comedy about second chances.',
      shortDescription: 'A comedian gets one last shot at stardom.',
      type: 'MOVIE',
      ageRating: 'PG13',
      releaseYear: 2024,
      releaseDate: new Date('2024-02-14'),
      duration: 112,
      thumbnailUrl: '/laugh-factory.jpg',
      backdropUrl: '/laugh-factory-backdrop.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      categoryId: comedy.id,
      tags: JSON.stringify(['comedy', 'drama', 'inspirational']),
      quality: JSON.stringify(['1080p', '720p']),
      isExclusive: false,
      isFeatured: false,
      isTrending: false,
      status: 'PUBLISHED',
      averageRating: 7.8,
      ratingCount: 4500,
      viewCount: 450000,
    },
  })

  await prisma.video.upsert({
    where: { slug: 'shadow-realm' },
    update: {
      thumbnailUrl: '/shadow-realm.jpg',
      backdropUrl: '/shadow-realm-backdrop.jpg',
    },
    create: {
      title: 'Shadow Realm',
      slug: 'shadow-realm',
      description: 'A paranormal investigator confronts her past when a case hits too close to home.',
      shortDescription: 'Paranormal investigator confronts her past.',
      type: 'MOVIE',
      ageRating: 'R',
      releaseYear: 2023,
      releaseDate: new Date('2023-10-31'),
      duration: 118,
      thumbnailUrl: '/shadow-realm.jpg',
      backdropUrl: '/shadow-realm-backdrop.jpg',
      trailerUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
      categoryId: horror.id,
      tags: JSON.stringify(['horror', 'supernatural', 'mystery']),
      quality: JSON.stringify(['4K', '1080p', '720p']),
      isExclusive: true,
      isFeatured: false,
      isTrending: true,
      status: 'PUBLISHED',
      averageRating: 8.4,
      ratingCount: 6700,
      viewCount: 670000,
    },
  })

  // Create sample series
  const series1 = await prisma.video.upsert({
    where: { slug: 'neon-dynasty' },
    update: {
      thumbnailUrl: '/neon-dynasty.jpg',
      backdropUrl: '/neon-dynasty-backdrop.jpg',
    },
    create: {
      title: 'Neon Dynasty',
      slug: 'neon-dynasty',
      description: 'In a cyberpunk metropolis, rival corporations wage war while an underground resistance fights for freedom.',
      shortDescription: 'Corporate war meets underground resistance.',
      type: 'SERIES',
      ageRating: 'TV_MA',
      releaseYear: 2024,
      releaseDate: new Date('2024-01-15'),
      thumbnailUrl: '/neon-dynasty.jpg',
      backdropUrl: '/neon-dynasty-backdrop.jpg',
      categoryId: scifi.id,
      tags: JSON.stringify(['sci-fi', 'cyberpunk', 'action', 'drama']),
      quality: JSON.stringify(['4K', '1080p', '720p']),
      isExclusive: true,
      isFeatured: false,
      isTrending: true,
      status: 'PUBLISHED',
      averageRating: 9.4,
      ratingCount: 32000,
      viewCount: 3200000,
    },
  })

  await prisma.video.upsert({
    where: { slug: 'the-last-archive' },
    update: {
      thumbnailUrl: '/last-archive.jpg',
      backdropUrl: '/last-archive-backdrop.jpg',
    },
    create: {
      title: 'The Last Archive',
      slug: 'the-last-archive',
      description: 'Post-apocalyptic librarians preserve humanity\'s knowledge against those who would erase history.',
      shortDescription: 'Librarians preserve knowledge in a ruined world.',
      type: 'SERIES',
      ageRating: 'TV_14',
      releaseYear: 2023,
      releaseDate: new Date('2023-09-01'),
      thumbnailUrl: '/last-archive.jpg',
      backdropUrl: '/last-archive-backdrop.jpg',
      categoryId: drama.id,
      tags: JSON.stringify(['drama', 'post-apocalyptic', 'mystery']),
      quality: JSON.stringify(['4K', '1080p', '720p']),
      isExclusive: true,
      isFeatured: true,
      isTrending: false,
      status: 'PUBLISHED',
      averageRating: 9.1,
      ratingCount: 18000,
      viewCount: 1800000,
    },
  })

  await prisma.video.upsert({
    where: { slug: 'city-of-lies' },
    update: {
      thumbnailUrl: '/city-of-lies.jpg',
      backdropUrl: '/city-of-lies-backdrop.jpg',
    },
    create: {
      title: 'City of Lies',
      slug: 'city-of-lies',
      description: 'A detective uncovers a web of corruption spanning decades in a city where everyone has something to hide.',
      shortDescription: 'Detective uncovers decades of corruption.',
      type: 'SERIES',
      ageRating: 'TV_MA',
      releaseYear: 2024,
      releaseDate: new Date('2024-03-01'),
      thumbnailUrl: '/city-of-lies.jpg',
      backdropUrl: '/city-of-lies-backdrop.jpg',
      categoryId: thriller.id,
      tags: JSON.stringify(['crime', 'thriller', 'noir']),
      quality: JSON.stringify(['4K', '1080p', '720p']),
      isExclusive: false,
      isFeatured: false,
      isTrending: true,
      status: 'PUBLISHED',
      averageRating: 8.8,
      ratingCount: 14500,
      viewCount: 1450000,
    },
  })

  await prisma.video.upsert({
    where: { slug: 'cosmic-frontier' },
    update: {
      thumbnailUrl: '/cosmic-frontier.jpg',
      backdropUrl: '/cosmic-frontier-backdrop.jpg',
    },
    create: {
      title: 'Cosmic Frontier',
      slug: 'cosmic-frontier',
      description: 'Explore the mysteries of deep space with the crew of the ISS Horizon in this documentary series.',
      shortDescription: 'Deep space exploration documentary.',
      type: 'SERIES',
      ageRating: 'TV_PG',
      releaseYear: 2024,
      releaseDate: new Date('2024-02-01'),
      thumbnailUrl: '/cosmic-frontier.jpg',
      backdropUrl: '/cosmic-frontier-backdrop.jpg',
      categoryId: documentary.id,
      tags: JSON.stringify(['documentary', 'space', 'science']),
      quality: JSON.stringify(['4K', '1080p', '720p']),
      isExclusive: false,
      isFeatured: false,
      isTrending: false,
      status: 'PUBLISHED',
      averageRating: 9.0,
      ratingCount: 9800,
      viewCount: 980000,
    },
  })

  // Create episodes for Neon Dynasty
  for (let i = 1; i <= 8; i++) {
    await prisma.episode.upsert({
      where: {
        videoId_seasonNumber_episodeNumber: {
          videoId: series1.id,
          seasonNumber: 1,
          episodeNumber: i,
        },
      },
      update: {
        thumbnailUrl: `/neon-dynasty-ep${i}.jpg`,
      },
      create: {
        videoId: series1.id,
        title: `Episode ${i}: ${['System Boot', 'Neon Shadows', 'Digital Rebellion', 'Corporate Espionage', 'Resistance Rising', 'Data Heist', 'Final Protocol', 'New Dawn'][i - 1]}`,
        episodeNumber: i,
        seasonNumber: 1,
        description: `Episode ${i} of Neon Dynasty - The cyberpunk saga continues.`,
        duration: 45 + Math.floor(Math.random() * 15),
        thumbnailUrl: `/neon-dynasty-ep${i}.jpg`,
        status: 'PUBLISHED',
      },
    })
  }

  // Create episodes for The Last Archive
  const series2 = await prisma.video.findUnique({ where: { slug: 'the-last-archive' } })
  if (series2) {
    for (let i = 1; i <= 6; i++) {
      await prisma.episode.upsert({
        where: {
          videoId_seasonNumber_episodeNumber: {
            videoId: series2.id,
            seasonNumber: 1,
            episodeNumber: i,
          },
        },
        update: {
          thumbnailUrl: `/last-archive-ep${i}.jpg`,
        },
        create: {
          videoId: series2.id,
          title: `Chapter ${i}: ${['The Burning Library', 'Hidden Knowledge', 'The Archivists', 'Forbidden Texts', 'The Resistance', 'A New Chapter'][i - 1]}`,
          episodeNumber: i,
          seasonNumber: 1,
          description: `Chapter ${i} of The Last Archive.`,
          duration: 50 + Math.floor(Math.random() * 10),
          thumbnailUrl: `/last-archive-ep${i}.jpg`,
          status: 'PUBLISHED',
        },
      })
    }
  }

  // Create episodes for City of Lies
  const series3 = await prisma.video.findUnique({ where: { slug: 'city-of-lies' } })
  if (series3) {
    for (let i = 1; i <= 10; i++) {
      await prisma.episode.upsert({
        where: {
          videoId_seasonNumber_episodeNumber: {
            videoId: series3.id,
            seasonNumber: 1,
            episodeNumber: i,
          },
        },
        update: {
          thumbnailUrl: `/city-of-lies-ep${i}.jpg`,
        },
        create: {
          videoId: series3.id,
          title: `Episode ${i}`,
          episodeNumber: i,
          seasonNumber: 1,
          description: `Episode ${i} of City of Lies.`,
          duration: 42 + Math.floor(Math.random() * 8),
          thumbnailUrl: `/city-of-lies-ep${i}.jpg`,
          status: 'PUBLISHED',
        },
      })
    }
  }

  // Create episodes for Cosmic Frontier
  const series4 = await prisma.video.findUnique({ where: { slug: 'cosmic-frontier' } })
  if (series4) {
    for (let i = 1; i <= 8; i++) {
      await prisma.episode.upsert({
        where: {
          videoId_seasonNumber_episodeNumber: {
            videoId: series4.id,
            seasonNumber: 1,
            episodeNumber: i,
          },
        },
        update: {
          thumbnailUrl: `/cosmic-frontier-ep${i}.jpg`,
        },
        create: {
          videoId: series4.id,
          title: `Episode ${i}: ${['The Solar System', 'Stellar Nurseries', 'Black Holes', 'Exoplanets', 'Dark Matter', 'Cosmic Microwave', 'The Multiverse', 'Future of Exploration'][i - 1]}`,
          episodeNumber: i,
          seasonNumber: 1,
          description: `Episode ${i} of Cosmic Frontier.`,
          duration: 44 + Math.floor(Math.random() * 6),
          thumbnailUrl: `/cosmic-frontier-ep${i}.jpg`,
          status: 'PUBLISHED',
        },
      })
    }
  }

  console.log('Database seeded successfully with movies, series, and episodes!')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })