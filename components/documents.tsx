import { listDocuments } from "@/lib/db";
import type { T } from "@/lib/i18n";
import { Paperclip } from "./icons";
import { card } from "./ui";

export async function SubmittedDocuments({ id, t, reviewer = false }: { id: string; t: T; reviewer?: boolean }) {
  const documents = await listDocuments(id);
  if (!documents.length) return null;
  return (
    <section className="mt-6" aria-labelledby="submitted-files">
      <h2 id="submitted-files" className="mb-3 text-lg font-semibold">{reviewer ? t("manualReview") : t("submittedFiles")}</h2>
      <ul className={`divide-y divide-line ${card}`}>
        {documents.map(doc => (
          <li key={doc.key}>
            <a href={`/files/application/${id}/${doc.key}`} download
              className="flex items-center gap-3 p-4 hover:bg-mist focus-visible:-outline-offset-2">
              <Paperclip className="shrink-0" />
              <span className="min-w-0">
                <span className="block font-medium">{t(`doc_${doc.key}`)}</span>
                <span className="block text-sm break-all text-lagoon underline">{doc.name}</span>
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
