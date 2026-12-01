import Link from "next/link";

export const metadata = { title: "Page not found" };

/** Shown for any address that does not exist (and for projects or files you are not allowed to see). */
export default function NotFound() {
  return (
    <div className="mx-auto max-w-xl py-10">
      <div className="card p-6 sm:p-8">
        <p className="label">Error 404</p>
        <h1 className="mt-1 text-5xl">Page not found</h1>
        <p className="mt-3 text-muted">The page you are looking for does not exist, was moved, or belongs to someone else. Check the address, or head back to the start.</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/" className="btn btn-primary">Back to home</Link>
          <Link href="/matches" className="btn btn-ghost">See matches</Link>
        </div>
      </div>
    </div>
  );
}
