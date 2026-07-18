import React, { useRef, useState } from "react";

export default function UploadArea({ onFileSelected, busy }) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);

  function handlePick() {
    inputRef.current?.click();
  }

  function handleFiles(files) {
    const file = files?.[0];
    if (!file) return;
    onFileSelected(file);
  }

  return (
    <div
      className={`upload ${dragOver ? "dragover" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        if (!busy) setDragOver(true);
      }}
      onDragLeave={() => setDragOver(false)}
      onDrop={(e) => {
        e.preventDefault();
        setDragOver(false);
        if (busy) return;
        handleFiles(e.dataTransfer.files);
      }}
    >
      <h2 style={{ margin: "0 0 6px 0", fontSize: 16 }}>Upload EDI 850 (.edi)</h2>
      <div className="small">Drag & drop a file here, or click the button to choose a file.</div>

      <div style={{ marginTop: 12 }}>
        <button onClick={handlePick} disabled={busy}>
          {busy ? "Uploading..." : "Choose File"}
        </button>
      </div>

      <input
        ref={inputRef}
        type="file"
        accept=".edi,.txt"
        style={{ display: "none" }}
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
