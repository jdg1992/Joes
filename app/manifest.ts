import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Brooklyn Joes Pizza',
    short_name: 'Joes Pizza',
    description: 'Cleaning checklists for Brooklyn Joes Pizza.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F6F1E8',
    theme_color: '#1C1210',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
