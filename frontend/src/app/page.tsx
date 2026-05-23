import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="space-y-16">
      <section className="text-center">
        <h1 className="text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
          Premium content, worth your time
        </h1>
        <p className="mx-auto mt-4 max-w-2xl text-lg text-gray-600">
          Subscribe to access exclusive blog posts, tutorials, and insights. Choose the tier
          that fits your needs.
        </p>
        <div className="mt-8 flex justify-center gap-4">
          <Link
            href="/blog"
            className="rounded-md bg-primary-600 px-6 py-3 text-sm font-medium text-white hover:bg-primary-700"
          >
            Browse posts
          </Link>
          <Link
            href="/subscriptions"
            className="rounded-md border border-gray-300 px-6 py-3 text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            View pricing
          </Link>
        </div>
      </section>
    </div>
  );
}
