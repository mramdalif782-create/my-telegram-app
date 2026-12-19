import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Download, FileText, Sparkles } from "lucide-react";
import { DownloadGate } from "@/app/download/[slug]/DownloadGate";
import { getPublicFileBySlug, getRelatedFiles } from "@/lib/downloads";
import { formatBytes, formatCount, timeAgo } from "@/lib/types";

export const dynamic = "force-dynamic";

const KIND_LABEL: Record<string, string> = {
  photo: "Image",
  video: "Video",
  audio: "Audio",
  document: "Document",
};

type Params = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Params): Promise<Metadata> {
  const { slug } = await params;
  const file = await getPublicFileBySlug(slug);
  if (!file) {
    return { title: "File not found · Atelier" };
  }
  const description = file.description.replace(/\s+/g, " ").slice(0, 180);
  return {
    title: `${file.title} · Atelier`,
    description,
    openGraph: {
      title: file.title,
      description,
      type: "website",
      images: file.thumbUrl ? [{ url: file.thumbUrl }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title: file.title,
      description,
      images: file.thumbUrl ? [file.thumbUrl] : undefined,
    },
  };
}

export default async function DownloadPage({ params }: Params) {
  const { slug } = await params;
  const file = await getPublicFileBySlug(slug);
  if (!file) notFound();

  const related = await getRelatedFiles(file, 4);
  const extension = file.fileName.split(".").pop()?.toUpperCase() ?? "FILE";

  return (
    <main className="aurora relative min-h-dvh overflow-hidden bg-obsidian-900">
      <div className="pointer-events-none absolute inset-0 grid-noise opacity-60" />
      <div className="pointer-events-none absolute -left-24 top-4 h-72 w-72 rounded-full bg-rose-500/18 blur-[110px] animate-float-slow" />
      <div className="pointer-events-none absolute right-0 top-40 h-80 w-80 rounded-full bg-violet-500/18 blur-[120px] animate-float-slow" />

      <div className="relative z-10 mx-auto w-full max-w-5xl px-4 pb-20 pt-5 sm:px-6">
        <header className="flex items-center gap-3">
          <Link
            href="/"
            className="press flex items-center gap-2.5 rounded-full border border-white/8 bg-white/5 px-3 py-2 text-xs font-medium text-ink-300 hover:bg-white/10 hover:text-white"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Atelier
          </Link>
          <span className="hidden text-[11px] text-ink-500 sm:block">
            Public download page
          </span>
          <Link
            href="/download"
            className="press ml-auto rounded-full border border-white/8 bg-white/5 px-3.5 py-2 text-xs font-medium text-ink-300 hover:bg-white/10 hover:text-white"
          >
            Browse library
          </Link>
        </header>

        <section className="mt-6 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          {/* Preview card */}
          <div className="glass-deep overflow-hidden rounded-3xl">
            <div className="relative aspect-[16/10] bg-obsidian-950/70">
              {file.thumbUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={file.thumbUrl}
                  alt={file.title}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="grid h-full place-items-center">
                  <div className="relative">
                    <div className="absolute inset-0 rounded-3xl bg-rose-500/20 blur-2xl" />
                    <div className="relative grid h-32 w-28 place-items-center rounded-2xl border border-white/10 bg-gradient-to-br from-white/10 to-white/4 text-rose-100">
                      <FileText className="h-12 w-12" />
                      <span className="mt-1 text-[11px] font-bold tracking-widest text-white/80">
                        {extension}
                      </span>
                    </div>
                  </div>
                </div>
              )}

              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-obsidian-950/85 via-transparent to-transparent" />
              <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-obsidian-950/80 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-white backdrop-blur">
                  {KIND_LABEL[file.category] ?? "File"}
                </span>
                {file.isFeatured && (
                  <span className="flex items-center gap-1 rounded-full bg-gradient-to-r from-rose-400 to-violet-500 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    <Sparkles className="h-3 w-3" /> Featured
                  </span>
                )}
              </div>
              <div className="absolute inset-x-4 bottom-4 flex flex-wrap items-end gap-2">
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur">
                  {formatBytes(file.size)}
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10.5px] font-medium text-white backdrop-blur">
                  {file.fileName}
                </span>
              </div>
            </div>

            <div className="space-y-3 p-5">
              <h1 className="text-xl font-semibold leading-tight tracking-tight text-white sm:text-2xl">
                {file.title}
              </h1>
              <dl className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
                {[
                  { label: "Uploaded", value: timeAgo(file.createdAt) },
                  { label: "Size", value: formatBytes(file.size) },
                  { label: "Downloads", value: formatCount(file.downloadCount) },
                ].map((stat) => (
                  <div
                    key={stat.label}
                    className="rounded-2xl border border-white/8 bg-white/5 px-3 py-2.5"
                  >
                    <dt className="text-[10px] uppercase tracking-wider text-ink-500">
                      {stat.label}
                    </dt>
                    <dd className="mt-0.5 text-sm font-semibold text-white">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>

          {/* Download gate */}
          <DownloadGate
            slug={file.slug}
            title={file.title}
            fileName={file.fileName}
            mimeType={file.mimeType}
            size={file.size}
            downloads={file.downloadCount}
          />
        </section>

        {/* Description */}
        <section className="glass-deep mt-5 rounded-3xl p-5 sm:p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wider text-rose-200">
            About this file
          </h2>
          <div className="mt-3 space-y-3 text-[14px] leading-relaxed text-ink-300">
            {file.description.split("\n").map((line, index) =>
              line.trim() ? <p key={index}>{line}</p> : null,
            )}
            {!file.description && (
              <p className="text-ink-500">
                No notes were added for this file. Download it and enjoy.
              </p>
            )}
          </div>
          <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-ink-500">
            <span className="rounded-full bg-white/6 px-2.5 py-1">
              {file.mimeType}
            </span>
            <span className="rounded-full bg-white/6 px-2.5 py-1">
              {extension}
            </span>
            <span className="rounded-full bg-white/6 px-2.5 py-1">
              {formatBytes(file.size)}
            </span>
          </div>
        </section>

        {/* Related files */}
        {related.length > 0 && (
          <section className="mt-8">
            <div className="flex items-end justify-between gap-3">
              <div>
                <h2 className="text-lg font-semibold tracking-tight text-white">
                  Related files
                </h2>
                <p className="text-[11.5px] text-ink-500">
                  More from the vault — all free to download
                </p>
              </div>
              <Link
                href="/download"
                className="press shrink-0 rounded-full border border-white/8 bg-white/5 px-3.5 py-2 text-xs font-medium text-ink-300 hover:bg-white/10 hover:text-white"
              >
                View all
              </Link>
            </div>

            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {related.map((item) => (
                <Link
                  key={item.id}
                  href={`/download/${item.slug}`}
                  className="press group flex items-center gap-3 rounded-2xl border border-white/8 bg-white/5 p-3 transition hover:border-rose-400/40 hover:bg-white/10"
                >
                  <span className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/8 bg-obsidian-950/60">
                    {item.thumbUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.thumbUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <span className="grid h-full place-items-center text-rose-100">
                        <FileText className="h-6 w-6" />
                      </span>
                    )}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">
                      {item.title}
                    </span>
                    <span className="mt-0.5 block text-[11px] text-ink-500">
                      {formatBytes(item.size)} · {formatCount(item.downloadCount)}{" "}
                      downloads
                    </span>
                  </span>
                  <Download className="h-4 w-4 shrink-0 text-ink-500 transition group-hover:text-rose-200" />
                </Link>
              ))}
            </div>
          </section>
        )}

        {/* Join channel */}
        <section className="mt-6 overflow-hidden rounded-3xl border border-rose-400/25 bg-gradient-to-br from-rose-500/14 via-pink-500/8 to-violet-500/14 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-4">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-rose-400 to-violet-500 text-white shadow-[0_18px_40px_-16px_rgba(244,114,182,0.9)]">
              <Sparkles className="h-6 w-6" />
            </div>
            <div className="min-w-0 flex-1">
              <h2 className="text-base font-semibold text-white sm:text-lg">
                Join The Atelier — a private club for women who build
              </h2>
              <p className="mt-1 text-[12.5px] text-ink-300">
                24,810 members · weekly drops, critique nights, and a shared media
                vault. New files land here first.
              </p>
            </div>
            <Link
              href="/"
              className="press accent-grad shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold text-white shadow-[0_18px_40px_-16px_rgba(244,114,182,0.9)]"
            >
              Open Atelier
            </Link>
          </div>
        </section>

        <footer className="mt-8 flex flex-col items-center gap-2 text-center">
          <p className="text-[11px] text-ink-600">
            Powered by Atelier · files are served directly, no sign-up required
          </p>
          <div className="flex items-center gap-3 text-[11px] text-ink-500">
            <Link href="/" className="hover:text-white">
              Home
            </Link>
            <span className="h-1 w-1 rounded-full bg-ink-600" />
            <Link href="/download" className="hover:text-white">
              Library
            </Link>
            <span className="h-1 w-1 rounded-full bg-ink-600" />
            <span>Obsidian theme</span>
          </div>
        </footer>
      </div>
    </main>
  );
}
