'use client';

import { useState, useRef } from 'react';

export default function ImageUploader({ onUpload, uploading, setUploading }) {
  const [preview, setPreview] = useState(null);
  const [dragActive, setDragActive] = useState(false);
  const [progress, setProgress] = useState(0);
  const fileInputRef = useRef(null);

  const handleFile = async (file) => {
    if (!file || !file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    // Show preview
    const reader = new FileReader();
    reader.onload = (e) => setPreview(e.target.result);
    reader.readAsDataURL(file);

    // Upload
    setUploading(true);
    setProgress(0);

    // Simulate progress for UX (real progress comes from Supabase)
    const progressInterval = setInterval(() => {
      setProgress((prev) => Math.min(prev + 15, 85));
    }, 200);

    try {
      await onUpload(file);
      setProgress(100);
    } catch (err) {
      console.error('Upload failed:', err);
      alert('Upload failed. Please try again.');
      setPreview(null);
    } finally {
      clearInterval(progressInterval);
      setUploading(false);
      setTimeout(() => setProgress(0), 1000);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setDragActive(true);
  };

  const handleDragLeave = () => setDragActive(false);

  return (
    <div>
      <label className="block text-sm font-medium text-charcoal mb-1.5">
        Product Image
      </label>

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => fileInputRef.current?.click()}
        className={`relative border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
          dragActive
            ? 'border-gold bg-gold/5'
            : 'border-gold/20 hover:border-gold/40 bg-cream/50'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => handleFile(e.target.files?.[0])}
          className="hidden"
        />

        {preview ? (
          <div className="space-y-3">
            <img
              src={preview}
              alt="Preview"
              className="w-32 h-32 object-cover rounded-lg mx-auto border border-gold/20"
            />
            <p className="text-xs text-charcoal-light">
              Click or drop to replace
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            <div className="text-3xl">📸</div>
            <p className="text-sm text-charcoal-light">
              <span className="font-medium text-gold-dark">Click to upload</span> or
              drag and drop
            </p>
            <p className="text-xs text-charcoal-light/60">
              JPG, PNG up to 5MB
            </p>
          </div>
        )}

        {/* Upload Progress */}
        {uploading && (
          <div className="mt-3">
            <div className="w-full h-1.5 bg-cream-dark rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-gold to-gold-dark rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-charcoal-light mt-1">
              Uploading... {progress}%
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
