'use client'

import { labelClass, primaryButtonClass, textAreaClass } from '@/components/styles'
import { completeTask } from '@/lib/actions'
import { useActionState, useRef, useState } from 'react'

export function CompleteForm({ id }: { id: string }) {
  const [state, action, pending] = useActionState(completeTask, {})
  const [preview, setPreview] = useState<string | null>(null)
  const [fileName, setFileName] = useState<string | null>(null)
  const cameraRef = useRef<HTMLInputElement>(null)
  const libraryRef = useRef<HTMLInputElement>(null)

  function choose(source: 'camera' | 'library', file: File | null) {
    if (source === 'camera' && libraryRef.current) libraryRef.current.value = ''
    if (source === 'library' && cameraRef.current) cameraRef.current.value = ''
    setPreview((current) => {
      if (current) URL.revokeObjectURL(current)
      return file ? URL.createObjectURL(file) : null
    })
    setFileName(file ? file.name || 'Photo' : null)
  }

  return (
    <form action={action} className="space-y-4">
      <input type="hidden" name="id" value={id} />
      {state.error && (
        <p role="alert" className="rounded-2xl bg-clay-soft px-4 py-3 text-sm font-semibold text-clay">
          {state.error}
        </p>
      )}
      <div className="space-y-3">
        <label className="flex min-h-14 cursor-pointer items-center justify-center rounded-2xl bg-espresso px-4 text-center text-base font-semibold text-paper">
          Take a photo
          <input
            ref={cameraRef}
            type="file"
            name="photo"
            accept="image/*"
            capture="environment"
            className="sr-only"
            onChange={(event) => choose('camera', event.target.files?.[0] ?? null)}
          />
        </label>
        <label className="flex min-h-14 cursor-pointer items-center justify-center rounded-2xl border border-line bg-card px-4 text-center text-base font-semibold">
          Choose a saved photo
          <input
            ref={libraryRef}
            type="file"
            name="photo"
            accept="image/*"
            className="sr-only"
            onChange={(event) => choose('library', event.target.files?.[0] ?? null)}
          />
        </label>
      </div>
      {preview && <img src={preview} alt="Selected proof photo" className="aspect-[4/3] w-full rounded-2xl object-cover" />}
      {fileName && <p className="text-sm text-muted">{fileName}</p>}
      <label className="block">
        <span className={labelClass}>
          Note <span className="font-normal text-muted">(optional)</span>
        </span>
        <textarea
          name="note"
          maxLength={500}
          rows={3}
          placeholder="Anything a manager should know"
          className={textAreaClass}
        />
      </label>
      <button type="submit" disabled={pending || !preview} className={primaryButtonClass}>
        {pending ? 'Saving…' : 'Mark complete'}
      </button>
      <p className="text-sm text-muted">A photo is required. On a phone, Take a photo opens the camera.</p>
    </form>
  )
}
