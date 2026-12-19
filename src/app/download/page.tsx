import Link from "next/link";
import { Download, FileText, Sparkles } from "lucide-react";
import { listPublicFiles } from "@/lib/downloads";
import { formatBytes, formatCount, timeAgo } from "@/lib/types";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Public library · Atelier",
  description:
    "Free downloads from the Atelier vault — lookbooks, worksheets, frameworks and set diaries.",
};

export default async function DownloadLibraryPage() {
  const files = await listPublicFiles(24);

  return (
    <main className="aurora relative min-h-dvh bg-obsidian-900">
      <div className="pointer-events-none absolute inset-0 grid-noise opacity-60" />
      <div className="pointer-events-none absolute -left-20 top-0 h-72 w-72 rounded-full bg-rose-500/18 blur-[110px] animate-float-slow" />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-20 pt-5 sm:px-6">
        <header className="flex items-center gap-3">
          <Link
            href="/"
            className="press flex items-center gap-2.5 rounded-full border border-white/8 bg-white/5 px-3 py-2 text-xs font-medium text-ink-300 hover:bg-white/10 hover:text-white"
          >
            Atelier
          </Link>
          <span className="text-[11px] text-ink-500">Public library</span>
        </header>

        <section className="mt-6">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/30 bg-rose-500/12 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-rose-200">
            <Sparkles className="h-3 w-3" /> {files.length} free downloads
          </span>
          <h1 className="mt-3 text-2xl font-semibold tracking-tight text-white sm:text-3xl">
            Files from the Atelier vault
          </h1>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-300">
            Lookbooks, worksheets, pricing frameworks and set diaries — shared
            publicly by creators in the club. No sign-up, no email wall.
          </p>
        </section>

        <section className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {files.map((file) => (
            <Link
              key={file.id}
              href={`/download/${file.slug}`}
              className="press group overflow-hidden rounded-3xl border border-white/8 bg-white/5 transition hover:border-rose-400/40 hover:bg-white/10"
            >
              <div className="relative aspect-[16/10] bg-obsidian-950/70">
                {file.thumbUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={file.thumbUrl}
                    alt={file.title}
                    className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="grid h-full place-items-center">
                    <span className="grid h-16 w-14 place-items-center rounded-2xl border border-white/10 bg-white/6 text-rose-100">
                      <FileText className="h-7 w-7" />
                    </span>
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full bg-obsidian-950/80 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
                  {file.category}
                </span>
              </div>
              <div className="space-y-1.5 p-4">
                <p className="line-clamp-2 text-sm font-semibold leading-snug text-white">
                  {file.title}
                </p>
                <p className="flex items-center gap-2 text-[11px] text-ink-500">
                  {formatBytes(file.size)} · {formatCount(file.downloadCount)}{" "}
                  downloads · {timeAgo(file.createdAt)}
                </p>
              </div>
            </Link>
          ))}
        </section>

        {files.length === 0 && (
          <p className="mt-10 text-center text-sm text-ink-500">
            Nothing published yet.
          </p>
        )}

        <footer className="mt-10 flex flex-col items-center gap-2 text-center">
          <Link
            href="/"
            className="press accent-grad rounded-full px-5 py-2.5 text-sm font-semibold text-white"
          >
            <Download className="mr-2 inline h-4 w-4" />
            Open Atelier
          </Link>
          <p className="text-[11px] text-ink-600">
            Powered by Atelier · Obsidian theme
          </p>
        </footer>
      </div>
    </main>
  );
}
