import React, { useRef, useState } from 'react';
import { ImagePlus, X, Loader2, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';

const BUCKET       = 'rms-skill-banners';
const MAX_BYTES    = 1_048_576;           // 1 MB hard limit after compression
const TARGET_BYTES = 1_000_000;           // target < 1 MB
const ACCEPT       = 'image/jpeg,image/png,image/webp,image/avif';

interface Props {
  userId: string;
  value: string | null;
  onChange: (url: string | null) => void;
}

/** Compress an image File to WEBP ≤ 1 MB, preserving aspect ratio at ≤1080p. */
async function compressImage(file: File): Promise<{ blob: Blob; compressed: boolean; sizeKb: number }> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const MAX_DIM = 1080;
      let { width, height } = img;
      if (width > MAX_DIM || height > MAX_DIM) {
        const ratio = Math.min(MAX_DIM / width, MAX_DIM / height);
        width  = Math.round(width  * ratio);
        height = Math.round(height * ratio);
      }
      const canvas = document.createElement('canvas');
      canvas.width  = width;
      canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);

      let quality = 0.85;
      const tryEncode = () => {
        canvas.toBlob(blob => {
          if (!blob) { reject(new Error('Canvas toBlob failed')); return; }
          if (blob.size <= TARGET_BYTES || quality <= 0.4) {
            resolve({ blob, compressed: true, sizeKb: Math.round(blob.size / 1024) });
          } else {
            quality -= 0.1;
            tryEncode();
          }
        }, 'image/webp', quality);
      };
      tryEncode();
    };
    img.onerror = reject;
    img.src = objectUrl;
  });
}

export default function HeroBannerUpload({ userId, value, onChange }: Props) {
  const inputRef              = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [progress,  setProgress]  = useState(0);

  const handleFile = async (file: File) => {
    if (!ACCEPT.split(',').some(t => file.type === t)) {
      toast.error('Unsupported format. Use JPEG, PNG, WEBP or AVIF.');
      return;
    }

    setUploading(true);
    setProgress(10);

    try {
      // ── Compress if needed ──────────────────────────────────────────
      let uploadBlob: Blob = file;
      let wasCompressed    = false;
      let finalSizeKb      = Math.round(file.size / 1024);

      if (file.size > MAX_BYTES) {
        setProgress(30);
        const result = await compressImage(file);
        uploadBlob   = result.blob;
        wasCompressed = result.compressed;
        finalSizeKb   = result.sizeKb;
        if (uploadBlob.size > MAX_BYTES) {
          toast.error('Image is too large even after compression. Try a smaller file.');
          return;
        }
      }

      setProgress(55);

      // ── Build safe filename ─────────────────────────────────────────
      const ext  = wasCompressed ? 'webp' : file.name.split('.').pop()?.replace(/[^a-z0-9]/gi, '') || 'jpg';
      const name = `${userId}/banner_${Date.now()}.${ext}`;

      // ── Upload ──────────────────────────────────────────────────────
      const { data, error: upErr } = await supabase.storage
        .from(BUCKET)
        .upload(name, uploadBlob, {
          contentType: wasCompressed ? 'image/webp' : file.type,
          upsert: true,
        });

      if (upErr) throw upErr;
      setProgress(85);

      // ── Get public URL ──────────────────────────────────────────────
      const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(data.path);
      setProgress(100);
      onChange(urlData.publicUrl);

      if (wasCompressed) {
        toast.success(`Banner uploaded & compressed to ${finalSizeKb} KB`);
      } else {
        toast.success('Banner uploaded successfully!');
      }
    } catch (err) {
      console.error('Banner upload error', err);
      toast.error('Upload failed. Please try again.');
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = async () => {
    if (!value) return;
    // Extract path after bucket URL
    try {
      const url  = new URL(value);
      const path = url.pathname.split(`/${BUCKET}/`)[1];
      if (path) await supabase.storage.from(BUCKET).remove([path]);
    } catch { /* ignore stale URL */ }
    onChange(null);
    toast.success('Banner removed');
  };

  return (
    <div className="space-y-2">
      {/* ── Preview ──────────────────────────────────────────────────── */}
      {value ? (
        <div className="relative rounded-xl overflow-hidden border border-border group">
          <div className="aspect-[3/1] w-full">
            <img src={value} alt="Hero banner" className="w-full h-full object-cover" />
          </div>
          {/* Overlay on hover */}
          <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="border border-white/60 text-white hover:bg-white/10"
              onClick={() => inputRef.current?.click()}
              disabled={uploading}
            >
              <ImagePlus className="h-4 w-4 mr-1.5" /> Change
            </Button>
            <Button
              type="button"
              size="sm"
              variant="ghost"
              className="border border-white/60 text-white hover:bg-white/10"
              onClick={handleRemove}
              disabled={uploading}
            >
              <X className="h-4 w-4 mr-1.5" /> Remove
            </Button>
          </div>
        </div>
      ) : (
        /* ── Drop zone ──────────────────────────────────────────────── */
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="w-full rounded-xl border-2 border-dashed border-border hover:border-primary/50 transition-colors bg-muted/30 hover:bg-primary/5 flex flex-col items-center justify-center gap-2 py-10 px-4 cursor-pointer disabled:cursor-not-allowed"
        >
          {uploading ? (
            <Loader2 className="h-8 w-8 text-primary animate-spin" />
          ) : (
            <ImagePlus className="h-8 w-8 text-muted-foreground" />
          )}
          <p className="text-sm font-medium text-foreground">
            {uploading ? 'Uploading…' : 'Upload Hero Background Image'}
          </p>
          <p className="text-xs text-muted-foreground text-center">
            JPEG, PNG, WEBP or AVIF · Max 5 MB · Auto-compressed to ≤1 MB
          </p>
        </button>
      )}

      {/* ── Upload progress bar ──────────────────────────────────────── */}
      {uploading && (
        <div className="space-y-1">
          <Progress value={progress} className="h-1.5" />
          <p className="text-xs text-muted-foreground text-right">{progress}%</p>
        </div>
      )}

      {/* ── Hint ─────────────────────────────────────────────────────── */}
      {!value && !uploading && (
        <div className="flex items-start gap-1.5 text-xs text-muted-foreground">
          <AlertCircle className="h-3.5 w-3.5 shrink-0 mt-0.5" />
          <span>This image appears as the full-width banner on your public profile. Recommended: 1200×400 px landscape.</span>
        </div>
      )}

      {/* ── Hidden file input ────────────────────────────────────────── */}
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT}
        className="hidden"
        onChange={e => { const f = e.target.files?.[0]; if (f) handleFile(f); }}
      />
    </div>
  );
}
