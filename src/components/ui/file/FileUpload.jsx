import { useRef, useState } from "react";
import { FileText, UploadCloud, X } from "lucide-react";

const MAX_FILE_BYTES = Math.floor(2.8 * 1024 * 1024); // Keeps base64 JSON safely under Vercel's 4.5 MB cap

function formatFileSize(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function FileUpload({ onPdfFileChange, inputId = "resume-upload" }) {
  const inputRef = useRef(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);

  const processFile = (file) => {
    if (!file) {
      return;
    }

    const isPdf =
      file.type === "application/pdf" ||
      file.name.toLowerCase().endsWith(".pdf");

    if (!isPdf) {
      setError("Only PDF files are allowed.");
      setSelectedFile(null);
      onPdfFileChange(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError("File size must be 2.8 MB or smaller.");
      setSelectedFile(null);
      onPdfFileChange(null);
      if (inputRef.current) inputRef.current.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setSelectedFile(file);
      setError(null);
      onPdfFileChange(reader.result);
    };
    reader.onerror = () => {
      setError("Could not read the selected file. Please try again.");
      setSelectedFile(null);
      onPdfFileChange(null);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (event) => {
    processFile(event.target.files?.[0]);
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (event) => {
    event.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsDragging(false);
    processFile(event.dataTransfer.files?.[0]);
  };

  const handleClear = () => {
    setSelectedFile(null);
    setError(null);
    onPdfFileChange(null);
    if (inputRef.current) {
      inputRef.current.value = "";
    }
  };

  return (
    <div className="flex flex-col flex-grow mb-2">
      <div
        className={`relative w-full py-6 px-4 bg-white border-2 border-dashed rounded-md transition-colors ${
          error
            ? "border-red-500 bg-red-50/40"
            : isDragging
              ? "border-[#4CAF7A] bg-[#65e7a1]/15"
              : "border-gray-300 hover:border-[#4CAF7A]"
        }`}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        <input
          ref={inputRef}
          id={inputId}
          type="file"
          accept=".pdf,application/pdf"
          className={`absolute inset-0 z-10 w-full h-full opacity-0 cursor-pointer ${
            selectedFile ? "pointer-events-none" : ""
          }`}
          onChange={handleFileChange}
        />

        {selectedFile ? (
          <div className="flex items-center justify-between gap-3 relative z-20">
            <div className="flex items-center gap-3 min-w-0">
              <FileText
                className="h-8 w-8 shrink-0 text-[#4CAF7A]"
                aria-hidden="true"
              />
              <div className="min-w-0">
                <p className="font-medium text-gray-900 truncate">
                  {selectedFile.name}
                </p>
                <p className="text-xs text-gray-500">
                  {formatFileSize(selectedFile.size)}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={handleClear}
              className="inline-flex items-center gap-1 rounded-md border border-gray-300 px-2.5 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
              aria-label="Remove selected resume"
            >
              <X className="h-4 w-4" aria-hidden="true" />
              Remove
            </button>
          </div>
        ) : (
          <div className="flex flex-col space-y-2 items-center justify-center text-center">
            <UploadCloud
              className="h-10 w-10 text-[#4CAF7A]"
              aria-hidden="true"
            />
            <p className={error ? "text-red-600 text-sm font-medium" : "text-gray-700 text-sm"}>
              {error || "Drag and drop your PDF resume here, or click to browse."}
            </p>
            <span className="inline-flex items-center py-2 px-4 text-white text-sm font-medium rounded-md bg-[#4CAF7A]">
              Select a PDF file
            </span>
          </div>
        )}
      </div>
    </div>
  );
}

export default FileUpload;
