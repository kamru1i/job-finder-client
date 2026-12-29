import { fetchApplicationResumeBlobUrl } from "@/lib/api";
import { Download, FileText, Loader2, X } from "lucide-react";
import { useEffect, useState } from "react";

const ResumePreviewModal = ({ application, onClose }) => {
  const [state, setState] = useState({
    url: null,
    loading: true,
    error: null,
  });

  useEffect(() => {
    if (!application?._id) return undefined;

    let active = true;
    let createdUrl = null;

    fetchApplicationResumeBlobUrl(application._id)
      .then((blobUrl) => {
        createdUrl = blobUrl;
        if (active) {
          setState({ url: blobUrl, loading: false, error: null });
        } else {
          URL.revokeObjectURL(blobUrl);
        }
      })
      .catch((err) => {
        if (active) {
          setState({
            url: null,
            loading: false,
            error: err.message || "Could not load resume PDF.",
          });
        }
      });

    return () => {
      active = false;
      if (createdUrl) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [application?._id]);

  if (!application) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-label={`Resume preview for ${application.name}`}
    >
      <div className="bg-card text-foreground w-full max-w-4xl h-[85vh] rounded-2xl border border-border shadow-2xl flex flex-col overflow-hidden">
        <div className="flex items-center justify-between gap-3 px-5 py-3.5 border-b border-border">
          <div className="flex items-center gap-2.5 min-w-0">
            <FileText className="h-5 w-5 text-[#4CAF7A] shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="font-bold text-base truncate">
                {application.name} — Resume
              </h2>
              <p className="text-xs text-muted-foreground truncate">
                {application.resumeFilename || "Resume.pdf"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {state.url && (
              <a
                href={state.url}
                download={application.resumeFilename || `${application.name}_CV.pdf`}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#4CAF7A] hover:bg-[#54c388] text-white text-xs font-semibold px-3 py-1.5"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                Download
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg p-1.5 hover:bg-muted"
              aria-label="Close resume preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 bg-muted/40 flex items-center justify-center overflow-hidden">
          {state.loading && (
            <div className="flex items-center gap-2 text-muted-foreground">
              <Loader2 className="h-5 w-5 animate-spin text-[#4CAF7A]" />
              <span>Loading private PDF resume...</span>
            </div>
          )}

          {!state.loading && state.error && (
            <div className="text-center p-6 max-w-md">
              <p className="text-red-600 dark:text-red-400 font-medium mb-2">
                {state.error}
              </p>
              <p className="text-xs text-muted-foreground">
                Note: Seeded demo applications do not include an uploaded PDF file.
              </p>
            </div>
          )}

          {!state.loading && state.url && (
            <iframe
              src={state.url}
              title={`${application.name} Resume PDF`}
              className="w-full h-full border-0"
            />
          )}
        </div>
      </div>
    </div>
  );
};

export default ResumePreviewModal;
