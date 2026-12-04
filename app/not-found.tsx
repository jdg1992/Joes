import Link from 'next/link'

export default function NotFound() {
  return (
    <main id="main" className="mx-auto flex min-h-dvh w-full max-w-lg flex-col justify-center px-4">
      <p className="font-display text-4xl">That page is not on the list.</p>
      <Link href="/" className="mt-6 inline-flex min-h-14 items-center justify-center rounded-2xl bg-caramel px-5 font-semibold text-white">
        Back to Brooklyn Joes Pizza
      </Link>
    </main>
  )
}
