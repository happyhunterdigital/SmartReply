import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-4 px-5 text-center">
      <h1 className="text-4xl font-black">404 – Page not found</h1>
      <p className="max-w-md text-sm text-muted">
        The page you are looking for does not exist or has moved.
      </p>
      <Link
        href="/"
        className="inline-flex items-center justify-center gap-2 rounded-md bg-orange-700 px-5 py-2 text-sm font-bold text-white transition hover:bg-orange-800"
      >
        Back to SmartReply home
      </Link>
      <Link href="/login" className="text-sm underline">Sign in</Link>
    </div>
  );
}
