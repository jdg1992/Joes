import 'server-only'

import fs from 'fs'
import path from 'path'
import sharp from 'sharp'

const PHOTO_ID = /^[a-zA-Z0-9_-]{8,80}$/
const MAX_BYTES = 8_000_000

export function uploadsDir() {
  return path.join(process.cwd(), 'data', 'uploads')
}

function assertPhotoId(id: string) {
  if (!PHOTO_ID.test(id)) throw new Error('Invalid photo id.')
  return id
}

export async function saveJpeg(id: string, jpeg: Buffer) {
  const photoId = assertPhotoId(id)
  const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
  if (token) {
    const { put } = await import('@vercel/blob')
    const blob = await put(`photos/${photoId}.jpg`, jpeg, {
      access: 'private',
      contentType: 'image/jpeg',
      token,
      addRandomSuffix: false,
      allowOverwrite: true,
    })
    return { id: photoId, url: blob.url }
  }
  const dir = uploadsDir()
  fs.mkdirSync(dir, { recursive: true })
  const filePath = path.join(dir, `${photoId}.jpg`)
  await fs.promises.writeFile(filePath, jpeg)
  return { id: photoId, url: null as string | null }
}

function isUpload(value: unknown): value is File {
  return (
    typeof value === 'object' &&
    value !== null &&
    'arrayBuffer' in value &&
    'size' in value &&
    typeof (value as File).arrayBuffer === 'function' &&
    (value as File).size > 0
  )
}

export function pickUpload(formData: FormData) {
  const files = formData.getAll('photo').filter(isUpload)
  return files[files.length - 1] ?? null
}

export async function savePhoto(file: File) {
  if (file.size > MAX_BYTES) {
    throw new Error('That photo is larger than 8MB. Try a smaller one.')
  }
  const input = Buffer.from(await file.arrayBuffer())
  let jpeg: Buffer
  try {
    jpeg = await sharp(input, { failOn: 'error', limitInputPixels: 40_000_000 })
      .rotate()
      .resize(1600, 1600, { fit: 'inside', withoutEnlargement: true })
      .jpeg({ quality: 82 })
      .toBuffer()
  } catch {
    throw new Error('That file is not a photo we can use. Try a JPEG or PNG.')
  }
  if (jpeg.length < 100) throw new Error('That photo looks empty. Try another one.')
  return saveJpeg(crypto.randomUUID(), jpeg)
}

export async function readPhoto(id: string, remoteUrl: string | null) {
  if (!PHOTO_ID.test(id)) return null
  if (remoteUrl) {
    const token = process.env.BLOB_READ_WRITE_TOKEN?.trim()
    if (!token) return null
    const { get } = await import('@vercel/blob')
    const result = await get(remoteUrl, { access: 'private', token })
    if (!result || result.statusCode !== 200) return null
    const bytes = new Uint8Array(await new Response(result.stream).arrayBuffer())
    return { bytes, contentType: result.blob.contentType || 'image/jpeg' }
  }
  const filePath = path.join(uploadsDir(), `${id}.jpg`)
  if (!filePath.startsWith(uploadsDir())) return null
  if (!fs.existsSync(filePath)) return null
  const bytes = new Uint8Array(await fs.promises.readFile(filePath))
  return { bytes, contentType: 'image/jpeg' }
}

export async function clearLocalUploads() {
  const dir = uploadsDir()
  if (!fs.existsSync(dir)) return
  for (const name of await fs.promises.readdir(dir)) {
    if (name.endsWith('.jpg')) await fs.promises.unlink(path.join(dir, name))
  }
}
