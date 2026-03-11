import Link from "next/link";

export function PageLayout({
  children,
  title,
}: {
  children: React.ReactNode;
  title?: string;
}) {
  return (
    <div className="min-h-screen bg-tracker-bg">
      <header className="border-b border-tracker-brown/10 bg-white/50">
        <nav className="container mx-auto flex flex-wrap items-center justify-between gap-4 px-4 py-3">
          <Link
            href="/"
            className="text-xl font-bold text-tracker-brown hover:text-tracker-orange"
          >
            MEDS TRACKER
          </Link>
          <ul className="flex gap-4">
            <li>
              <Link
                href="/"
                className="text-tracker-brown hover:text-tracker-orange hover:underline"
              >
                Schedule
              </Link>
            </li>
            <li>
              <Link
                href="/medications"
                className="text-tracker-brown hover:text-tracker-orange hover:underline"
              >
                Medications
              </Link>
            </li>
            <li>
              <Link
                href="/history"
                className="text-tracker-brown hover:text-tracker-orange hover:underline"
              >
                History
              </Link>
            </li>
            <li>
              <Link
                href="/share"
                className="text-tracker-brown hover:text-tracker-orange hover:underline"
              >
                Share
              </Link>
            </li>
          </ul>
        </nav>
      </header>
      <main className="container mx-auto max-w-3xl px-4 py-6">
        {title ? (
          <h1 className="mb-6 text-2xl font-bold text-tracker-brown">
            {title}
          </h1>
        ) : null}
        {children}
      </main>
    </div>
  );
}
