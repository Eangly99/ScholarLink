"use client";

// Client boundary: no cookie access here, so the message is shown in both languages.
export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return (
    <main id="main" className="mx-auto flex min-h-[70dvh] max-w-lg flex-col justify-center px-6 py-16">
      <h1 className="text-2xl font-bold tracking-[-0.015em]">We couldn&apos;t load your records right now</h1>
      <p className="mt-1 font-semibold" lang="km">យើងមិនអាចផ្ទុកកំណត់ត្រារបស់អ្នកបានទេពេលនេះ</p>
      <p className="mt-4 text-[15px] text-muted">
        The records service didn&apos;t answer in time. Your data is safe. Try again in a moment.
      </p>
      <p className="mt-2 text-[15px] text-muted" lang="km">សេវាកំណត់ត្រាមិនបានឆ្លើយតបទាន់ពេល។ ទិន្នន័យរបស់អ្នកមានសុវត្ថិភាព។</p>
      <button
        onClick={reset}
        className="mt-8 inline-flex min-h-11 w-fit items-center rounded-full bg-ink px-5 font-medium text-white hover:bg-lagoon"
      >
        Try again · ព្យាយាមម្ដងទៀត
      </button>
    </main>
  );
}
