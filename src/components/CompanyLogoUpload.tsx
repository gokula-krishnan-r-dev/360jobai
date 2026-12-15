import React, { useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Upload, Loader2, CheckCircle2, Building2 } from 'lucide-react';
import { supabase } from '@/db/supabase';
import { updateProfile } from '@/lib/api';
import { toast } from 'sonner';

interface Props {
  userId: string;
  currentLogoUrl?: string | null;
  companyName?: string | null;
  onUploaded?: (url: string) => void;
}

const MAX_SIZE = 1_048_576; // 1 MB
const BUCKET = 'company-logos';

/** Compress image to WEBP under 1 MB */
async function compressToWebp(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      let { width, height } = img;
      // cap at 1080p
      if (height > 1080) { width = Math.round(width * 1080 / height); height = 1080; }
      else if (width > 1920) { height = Math.round(height * 1920 / width); width = 1920; }

      const canvas = document.createElement('canvas');
      canvas.width = width; canvas.height = height;
      const ctx = canvas.getContext('2d')!;
      ctx.drawImage(img, 0, 0, width, height);

      let quality = 0.8;
      const tryCompress = () => {
        canvas.toBlob(blob => {
          if (!blob) return reject(new Error('Compression failed'));
          if (blob.size <= MAX_SIZE || quality < 0.2) return resolve(blob);
          quality -= 0.1;
          tryCompress();
        }, 'image/webp', quality);
      };
      tryCompress();
    };
    img.onerror = reject;
    img.src = url;
  });
}

export default function CompanyLogoUpload({ userId, currentLogoUrl, companyName, onUploaded }: Props) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [preview, setPreview] = useState<string | null>(currentLogoUrl ?? null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const handleFile = async (file: File) => {
    if (!['image/jpeg', 'image/png', 'image/gif', 'image/webp', 'image/avif'].includes(file.type)) {
      toast.error('Unsupported format. Use JPEG, PNG, GIF, WEBP, or AVIF.');
      return;
    }

    setUploading(true);
    setProgress(10);

    try {
      let blob: Blob = file;
      let wasCompressed = false;

      if (file.size > MAX_SIZE) {
        toast.info('Image too large — compressing automatically…');
        blob = await compressToWebp(file);
        wasCompressed = true;
      }
      setProgress(40);

      // Safe filename: userId + timestamp
      const ext = wasCompressed ? 'webp' : file.name.split('.').pop()?.replace(/[^a-z0-9]/gi, '') || 'jpg';
      const path = `${userId}/logo_${Date.now()}.${ext}`;

      const { data, error } = await supabase.storage
        .from(BUCKET)
        .upload(path, blob, { contentType: wasCompressed ? 'image/webp' : file.type, upsert: true });

      if (error) throw error;
      setProgress(75);

      const { data: urlData } = supabase.storage.from(BUCKET).getPublicUrl(data.path);
      const publicUrl = urlData.publicUrl;

      await updateProfile(userId, { avatar_url: publicUrl });
      setProgress(100);
      setPreview(publicUrl);
      onUploaded?.(publicUrl);

      const sizeKb = (blob.size / 1024).toFixed(0);
      toast.success(wasCompressed
        ? `Logo uploaded & compressed to ${sizeKb} KB`
        : 'Company logo uploaded successfully!');
    } catch (err) {
      toast.error('Upload failed — please try again');
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = '';
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const initial = (companyName || 'C')[0].toUpperCase();

  return (
    <div className="flex flex-col items-center gap-3">
      {/* Logo preview / drop zone */}
      <div
        onDrop={onDrop}
        onDragOver={e => e.preventDefault()}
        onClick={() => !uploading && inputRef.current?.click()}
        className="relative flex h-20 w-20 cursor-pointer items-center justify-center overflow-hidden rounded-xl border-2 border-dashed border-primary/40 bg-primary/5 hover:border-primary/70 hover:bg-primary/10 transition-all"
      >
        {preview ? (
          <img src={preview} alt="Company logo" className="h-full w-full object-cover" />
        ) : (
          <span className="text-2xl font-bold text-primary/50">{initial}</span>
        )}
        {uploading && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-background/80">
            <Loader2 className="h-5 w-5 animate-spin text-primary mb-1" />
            <span className="text-xs text-muted-foreground">{progress}%</span>
          </div>
        )}
        {!uploading && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/0 hover:bg-background/60 transition-colors opacity-0 hover:opacity-100">
            <Upload className="h-5 w-5 text-primary" />
          </div>
        )}
      </div>

      {/* Progress bar */}
      {uploading && progress > 0 && (
        <div className="w-full max-w-[80px] h-1 rounded-full bg-muted overflow-hidden">
          <div className="h-full bg-primary transition-all duration-300 rounded-full" style={{ width: `${progress}%` }} />
        </div>
      )}

      <input ref={inputRef} type="file" accept="image/jpeg,image/png,image/gif,image/webp,image/avif" className="hidden" onChange={onInputChange} />

      <Button
        type="button"
        variant="outline"
        size="sm"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="h-7 text-xs gap-1.5 w-full max-w-[120px]"
      >
        {uploading ? <Loader2 className="h-3 w-3 animate-spin" /> : preview ? <CheckCircle2 className="h-3 w-3 text-primary" /> : <Building2 className="h-3 w-3" />}
        {uploading ? 'Uploading…' : preview ? 'Change Logo' : 'Upload Logo'}
      </Button>
      <p className="text-xs text-muted-foreground text-center">JPEG, PNG, WEBP · Max 1 MB</p>
    </div>
  );
}
