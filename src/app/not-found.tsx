import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[75dvh] items-center justify-center px-6 py-24">
      <div className="arch-canvas max-w-md p-8 text-center">
        <span className="section-label">404 // Not Found</span>
        <h1 className="mt-2 font-heading text-4xl font-normal tracking-[-0.02em] text-foreground">
          Page not <em>found.</em>
        </h1>
        <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
          The route you requested does not exist on this portfolio.
        </p>
        <div className="mt-6">
          <Link href="/" className="btn-primary">
            Back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
