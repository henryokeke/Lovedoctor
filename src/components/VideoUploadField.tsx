import React, { useRef, useState } from 'react';
import { Trash2, Upload, Video } from 'lucide-react';
import { UploadFolder, uploadMediaFileToStorage } from '../services/storageService';
import { isDirectVideoUrl, parseEmbedVideoUrl, safeExternalUrl } from '../utils/storage';

interface VideoUploadFieldProps {
  label?: string;
  folder: UploadFolder;
  value: string;
  onChange: (nextUrl: string) => void;
  onNotice?: (kind: 'success' | 'error', text: string) => void;
}

export const VideoUploadField: React.FC<VideoUploadFieldProps> = ({
  label = 'Video (upload from device or paste link)',
  folder,
  value,
  onChange,
  onNotice,
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState('');

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    setProgress(0);
    try {
      const downloadUrl = await uploadMediaFileToStorage(file, folder, 'video', (pct) => {
        setProgress(pct);
      });
      onChange(downloadUrl);
      onNotice?.('success', `Video "${file.name}" uploaded successfully.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Unable to upload video file.';
      setError(msg);
      onNotice?.('error', msg);
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const safeUrl = safeExternalUrl(value);
  const isUploadedVideo = isDirectVideoUrl(value);
  const embedUrl = parseEmbedVideoUrl(value);

  return (
    <div className="space-y-2.5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="block text-xs text-[#5C5454]">{label}</label>
        {value && !uploading && (
          <button
            type="button"
            onClick={() => {
              onChange('');
              setError('');
            }}
            className="inline-flex items-center gap-1 text-[11px] font-medium text-[#9F1239] hover:underline cursor-pointer"
          >
            <Trash2 className="w-3 h-3" />
            <span>Remove video</span>
          </button>
        )}
      </div>

      <div className="flex flex-col sm:flex-row gap-2">
        <input
          ref={inputRef}
          type="file"
          accept="video/mp4,video/webm,video/quicktime,video/*"
          onChange={handleFileChange}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs font-medium bg-[#171414] text-white hover:bg-[#C81E2B] disabled:opacity-60 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Upload className="w-3.5 h-3.5" />
          <span>{uploading ? `Uploading ${progress}%...` : 'Upload Video'}</span>
        </button>
        <input
          type="url"
          maxLength={1000}
          disabled={uploading}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Or paste YouTube / Vimeo link (optional)"
          className="flex-1 min-w-0 px-3 py-2 text-sm bg-white border border-[#EDE4E5] text-[#171414]"
        />
      </div>

      {uploading && (
        <div className="space-y-1">
          <div className="w-full h-1.5 bg-[#EDE4E5] overflow-hidden">
            <div
              className="h-full bg-[#C81E2B] transition-all duration-200"
              style={{ width: `${progress}%` }}
            />
          </div>
          <p className="text-[11px] text-[#5C5454] tabular-nums">
            Uploading video directly to Firebase Storage… {progress}% (max 100 MB)
          </p>
        </div>
      )}

      {error && (
        <p className="text-xs text-[#9F1239] bg-[#FEF2F2] border border-[#FECACA] px-3 py-2 leading-relaxed">
          {error}
        </p>
      )}

      {!uploading && safeUrl && isUploadedVideo && (
        <div className="border border-[#EDE4E5] bg-[#171414] aspect-video max-w-sm overflow-hidden">
          <video
            src={safeUrl}
            controls
            playsInline
            preload="metadata"
            className="w-full h-full object-contain bg-black"
          />
        </div>
      )}

      {!uploading && safeUrl && !isUploadedVideo && embedUrl && (
        <p className="inline-flex items-center gap-1.5 text-[11px] text-[#5C5454]">
          <Video className="w-3.5 h-3.5 text-[#C81E2B]" />
          <span>Embedded video link ready.</span>
        </p>
      )}
    </div>
  );
};
