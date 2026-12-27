import { useState } from "react";
import { ExternalLink, Download, Loader2, FileText } from "lucide-react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";

const youtubeId = (url) => {
  if (!url) return null;
  const match = url.match(/(?:youtube\.com\/(?:watch\?v=|embed\/)|youtu\.be\/)([\w-]{11})/);
  return match ? match[1] : null;
};

export default function LibraryMedia({ item }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const yt = youtubeId(item.media_url);
  const isVideoFile = item.media_type === "video" && /\.(mp4|webm|mov)(\?.*)?$/i.test(item.media_url || "");

  const openFile = async () => {
    setBusy(true);
    setError("");
    try {
      const res = await base44.integrations.Core.CreateFileSignedUrl({ file_uri: item.file_uri, expires_in: 300 });
      window.open(res.signed_url, "_blank", "noopener,noreferrer");
    } catch {
      setError("Could not open this file. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  const hasMedia = yt || item.media_url || item.file_uri;

  return (
    <div className="space-y-4">
      {yt && (
        <div className="aspect-video overflow-hidden rounded-2xl bg-black">
          <iframe
            src={`https://www.youtube.com/embed/${yt}`}
            title={item.title}
            className="h-full w-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        </div>
      )}
      {!yt && isVideoFile && (
        <video controls src={item.media_url} className="aspect-video w-full rounded-2xl bg-black" />
      )}
      {!yt && !isVideoFile && item.media_type === "image" && item.media_url && (
        <img src={item.media_url} alt={item.title} className="max-h-[520px] w-full rounded-2xl object-contain bg-muted" />
      )}

      <div className="flex flex-wrap gap-3">
        {item.media_url && !yt && !isVideoFile && item.media_type !== "image" && (
          <Button asChild>
            <a href={item.media_url} target="_blank" rel="noopener noreferrer">
              Open Resource <ExternalLink className="ml-1.5 h-4 w-4" />
            </a>
          </Button>
        )}
        {item.file_uri && (
          <Button onClick={openFile} disabled={busy}>
            {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Download className="mr-2 h-4 w-4" />}
            View / Download File
          </Button>
        )}
      </div>

      {error && <p className="text-sm text-destructive">{error}</p>}
      {!hasMedia && (
        <div className="flex items-center gap-3 rounded-xl border border-dashed border-border bg-card p-5 text-sm text-muted-foreground">
          <FileText className="h-5 w-5" /> This resource will be made available here shortly.
        </div>
      )}
    </div>
  );
}