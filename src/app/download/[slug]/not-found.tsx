import Link from "next/link";
import { FileX2 } from "lucide-react";

export default function DownloadNotFound() {
  return (
    <main className="aurora grid min-h-dvh place-items-center bg-obsidian-900 px-4">
      <div className="glass-deep w-full max-w-md rounded-3xl p-8 text-center">
        <span className="mx-auto grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-rose-400/25 to-violet-500/25 text-rose-100">
          <FileX2 className="h-7 w-7" />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-white">
          This file link has expired
        </h1>
        <p className="mt-2 text-sm text-ink-500">
          The creator may have unpublished it, or the link is mistyped. Everything
          public lives in the library.
        </p>
        <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
          <Link
            href="/download"
            className="press accent-grad rounded-full px-5 py-2.5 text-sm font-semibold text-white"
          >
            Browse the library
          </Link>
          <Link
            href="/"
            className="press rounded-full border border-white/10 bg-white/6 px-5 py-2.5 text-sm font-medium text-white hover:bg-white/12"
          >
            Open Atelier
          </Link>
        </div>
      </div>
    </main>
  );
}
