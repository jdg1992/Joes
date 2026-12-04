import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Brooklyn Joes Cleaning',
    short_name: 'Joes',
    description: 'Cleaning checklists for Brooklyn Joes.',
    start_url: '/',
    display: 'standalone',
    background_color: '#F3EADF',
    theme_color: '#2A1C14',
    icons: [{ src: '/icon.svg', sizes: 'any', type: 'image/svg+xml' }],
  }
}
