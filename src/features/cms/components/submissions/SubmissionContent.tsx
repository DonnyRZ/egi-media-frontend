import { sanitizeEditorialHtml } from "@/shared/utils/editorial-html";
import type { SubmissionDetail } from "@/features/cms/types/submission.types";
import { CurationComparison } from "./CurationComparison";

function safeVideoUrl(value:string) {try {const url=new URL(value);return ["https:","http:"].includes(url.protocol)?url.href:null;}catch{return null;}}
export function SubmissionContent({entry}:{entry:SubmissionDetail}) {
  if(entry.kind==="curation")return <CurationComparison entry={entry} />;
  if(entry.article){const article=entry.article;return <article className="submission-article">{entry.state==="published"&&article.translation_status!=="ready"&&<p className="submission-note">Disetujui. Penerbitan artikel menunggu terjemahan siap.</p>}<p className="text-sm text-slate-500">{[article.category_name,article.topic_name].filter(Boolean).join(" · ")}</p>{article.featured_image&&<img className="submission-cover" src={article.featured_image} alt={article.featured_image_alt??""} />}<h3>{article.title}</h3>{article.summary&&<p className="submission-summary">{article.summary}</p>}<div className="prose max-w-none" dangerouslySetInnerHTML={{__html:sanitizeEditorialHtml(article.content)}} /></article>;}
  if(entry.video){const video=entry.video,href=safeVideoUrl(video.url);return <section className="submission-video">{(video.poster_landscape??video.poster_portrait)&&<img className={video.format==="short"?"is-vertical":""} src={(video.format==="short"?video.poster_portrait:video.poster_landscape)??video.poster_landscape??video.poster_portrait??""} alt="Pratinjau video" />}<h3>{video.title}</h3><dl><dt>Format</dt><dd>{video.format==="short"?"Vertikal · 9:16":"Horizontal · 16:9"}</dd><dt>Kategori</dt><dd>{video.category_name??"—"}</dd><dt>Program</dt><dd>{video.program_name??"—"}</dd></dl><p className="whitespace-pre-wrap">{video.description}</p>{href&&<a href={href} target="_blank" rel="noopener noreferrer" className="submission-video-link">Tonton video untuk ditinjau ↗</a>}</section>;}
  return <p role="alert">Rincian konten tidak tersedia. Muat ulang pengajuan sebelum mengambil tindakan.</p>;
}
