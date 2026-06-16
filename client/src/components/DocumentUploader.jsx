import React, { useState, useRef } from 'react';

export default function DocumentUploader({ onFileSelected, selectedFile, onRemoveFile, isLoading }) {
  const [dragActive, setDragActive] = useState(false);
  const fileInputRef = useRef(null);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      if (isValidFileType(file)) {
        onFileSelected(file);
      } else {
        alert("Please upload a valid image (PNG, JPG, WEBP) or a PDF file.");
      }
    }
  };

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      if (isValidFileType(file)) {
        onFileSelected(file);
      } else {
        alert("Please upload a valid image (PNG, JPG, WEBP) or a PDF file.");
      }
    }
  };

  const isValidFileType = (file) => {
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    return validTypes.includes(file.type);
  };

  const onButtonClick = () => {
    fileInputRef.current.click();
  };

  // Create preview for images
  const getPreview = () => {
    if (!selectedFile) return null;
    if (selectedFile.type.startsWith('image/')) {
      const url = URL.createObjectURL(selectedFile);
      return (
        <div className="preview-container">
          <img src={url} alt="Document preview" className="preview-image" />
        </div>
      );
    } else if (selectedFile.type === 'application/pdf') {
      return (
        <div className="preview-container">
          <div className="preview-pdf">
            <span className="pdf-icon">📄</span>
            <div>PDF Document</div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="card">
      <div>
        <h2 className="card-header-title">Upload Scanned Document</h2>
        <p className="card-header-desc">Upload a handwritten land record, certificate, affidavit, or receipt (Image or PDF).</p>
      </div>

      {!selectedFile ? (
        <div 
          className={`dropzone ${dragActive ? "drag-active" : ""}`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={onButtonClick}
        >
          <input 
            ref={fileInputRef}
            type="file" 
            style={{ display: 'none' }} 
            onChange={handleFileChange}
            accept=".png, .jpg, .jpeg, .webp, .pdf"
            disabled={isLoading}
          />
          <span className="upload-icon">📤</span>
          <div className="upload-text">Drag and drop file here, or click to browse</div>
          <div className="upload-subtext">Supports PNG, JPG, WEBP, and PDF (max 10MB)</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          {getPreview()}
          <div className="file-info-bar">
            <span className="file-info-text">{selectedFile.name}</span>
            <button 
              className="btn-remove" 
              onClick={onRemoveFile}
              disabled={isLoading}
            >
              Remove
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
