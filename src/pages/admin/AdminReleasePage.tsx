/**
 * AdminReleasePage — /admin/releases
 *
 * Allows admins to upload APK files directly to the `releases` Supabase Storage bucket
 * and record the release metadata in the `app_releases` table.
 */
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import DashboardLayout from '@/components/layouts/DashboardLayout';
import PageMeta from '@/components/common/PageMeta';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import {
  Upload, Download, Trash2, CheckCircle2, AlertCircle,
  FileArchive, RefreshCw, ArrowDownToLine, Clock,
} from 'lucide-react';
import { toast } from 'sonner';
import { supabase } from '@/db/supabase';

interface Release {
  id: string;
  version: string;
  platform: string;
  file_path: string;
  file_size_bytes: number | null;
  release_notes: string | null;
  is_latest: boolean;
  downloads: number;
  created_at: string;
  download_url?: string;
}

function fmtBytes(b: number | null) {
  if (!b) return 'Unknown';
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / (1024 * 1024)).toFixed(1)} MB`;
}

function fmtDate(s: string) {
  return new Date(s).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' });
}

export default function AdminReleasePage() {
  const [releases, setReleases] = useState<Release[]>([]);
  const [loading, setLoading]   = useState(true);
  const [uploading, setUploading] = useState(false);
  const [uploadPct, setUploadPct] = useState(0);

  // Form state
  const [version, setVersion]   = useState('');
  const [notes, setNotes]       = useState('');
  const [platform, setPlatform] = useState<'android' | 'ios'>('android');
  const [file, setFile]         = useState<File | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const fetchReleases = useCallback(async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from('app_releases')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) { toast.error('Failed to load releases'); setLoading(false); return; }

    // Attach public URLs
    const withUrls: Release[] = (data ?? []).map(r => {
      const { data: u } = supabase.storage.from('releases').getPublicUrl(r.file_path);
      return { ...r, download_url: u.publicUrl };
    });
    setReleases(withUrls);
    setLoading(false);
  }, []);

  useEffect(() => { fetchReleases(); }, [fetchReleases]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0] ?? null;
    setFile(f);
    // Auto-fill version from filename: e.g. "360jobai-v1.2.3.apk" → "1.2.3"
    if (f && !version) {
      const match = f.name.match(/v?(\d+\.\d+\.\d+)/);
      if (match) setVersion(match[1]);
    }
  };

  const handleUpload = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file || !version.trim()) { toast.error('Please select a file and enter a version'); return; }

    setUploading(true);
    setUploadPct(0);

    try {
      const ext      = file.name.split('.').pop() ?? 'apk';
      const filePath = `${platform}/360jobai-v${version.trim()}.${ext}`;

      // Upload to storage — simulate progress via XHR approach
      setUploadPct(10);
      const { error: uploadError } = await supabase.storage
        .from('releases')
        .upload(filePath, file, {
          upsert: true,
          contentType: platform === 'android'
            ? 'application/vnd.android.package-archive'
            : 'application/octet-stream',
        });

      if (uploadError) throw new Error(uploadError.message);
      setUploadPct(70);

      // Unset previous latest for this platform
      await supabase
        .from('app_releases')
        .update({ is_latest: false })
        .eq('platform', platform)
        .eq('is_latest', true);

      setUploadPct(80);

      // Insert new release record
      const { error: dbError } = await supabase.from('app_releases').insert({
        version:         version.trim(),
        platform,
        file_path:       filePath,
        file_size_bytes: file.size,
        release_notes:   notes.trim() || null,
        is_latest:       true,
      });

      if (dbError) throw new Error(dbError.message);
      setUploadPct(100);

      toast.success(`v${version} uploaded successfully!`);
      setVersion(''); setNotes(''); setFile(null);
      if (fileRef.current) fileRef.current.value = '';
      await fetchReleases();
    } catch (err) {
      toast.error((err as Error).message ?? 'Upload failed');
    } finally {
      setUploading(false);
      setUploadPct(0);
    }
  };

  const handleDelete = async (r: Release) => {
    if (!confirm(`Delete release v${r.version}?`)) return;
    // Remove from storage
    await supabase.storage.from('releases').remove([r.file_path]);
    // Remove DB row
    const { error } = await supabase.from('app_releases').delete().eq('id', r.id);
    if (error) { toast.error('Delete failed'); return; }
    toast.success('Release deleted');
    fetchReleases();
  };

  const setAsLatest = async (r: Release) => {
    // Unset existing latest
    await supabase.from('app_releases').update({ is_latest: false }).eq('platform', r.platform).eq('is_latest', true);
    // Set new latest
    const { error } = await supabase.from('app_releases').update({ is_latest: true }).eq('id', r.id);
    if (error) { toast.error('Update failed'); return; }
    toast.success(`v${r.version} is now the latest ${r.platform} release`);
    fetchReleases();
  };

  return (
    <DashboardLayout>
      <PageMeta title="Manage App Releases | Admin" description="Upload and manage 360JobAI APK releases." />
      <div className="max-w-3xl mx-auto px-4 py-6 space-y-6">

        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-lg font-bold">App Releases</h1>
            <p className="text-xs text-muted-foreground mt-0.5">Upload APK/IPA files and manage public download links</p>
          </div>
          <Button variant="outline" size="sm" onClick={fetchReleases} className="gap-1.5 h-8 text-xs">
            <RefreshCw className="h-3.5 w-3.5" />Refresh
          </Button>
        </div>

        {/* ── Upload form ── */}
        <motion.form
          onSubmit={handleUpload}
          className="rounded-2xl bg-card border border-border p-5 space-y-4"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 mb-1">
            <Upload className="h-4 w-4 text-primary" />
            <h2 className="text-sm font-semibold">Upload New Release</h2>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Platform</label>
              <div className="flex gap-2">
                {(['android', 'ios'] as const).map(p => (
                  <button key={p} type="button"
                    onClick={() => setPlatform(p)}
                    className={`flex-1 h-9 rounded-lg text-xs font-medium border transition-colors capitalize
                      ${platform === p ? 'bg-primary text-primary-foreground border-primary' : 'bg-muted border-border text-muted-foreground hover:bg-muted/80'}`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs text-muted-foreground mb-1 block">Version *</label>
              <Input
                value={version}
                onChange={e => setVersion(e.target.value)}
                placeholder="e.g. 1.0.0"
                className="h-9 text-sm"
                required
              />
            </div>
          </div>

          {/* File drop zone */}
          <div
            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-colors
              ${file ? 'border-primary/50 bg-primary/5' : 'border-border hover:border-primary/40 hover:bg-muted/30'}`}
            onClick={() => fileRef.current?.click()}
          >
            <input
              ref={fileRef}
              type="file"
              accept=".apk,.ipa,application/vnd.android.package-archive"
              onChange={handleFileChange}
              className="hidden"
            />
            {file ? (
              <div className="flex items-center justify-center gap-2 text-primary">
                <FileArchive className="h-5 w-5 shrink-0" />
                <div className="text-left">
                  <p className="text-sm font-medium truncate max-w-[220px]">{file.name}</p>
                  <p className="text-xs text-muted-foreground">{fmtBytes(file.size)}</p>
                </div>
              </div>
            ) : (
              <div className="text-muted-foreground">
                <Upload className="h-7 w-7 mx-auto mb-2 opacity-40" />
                <p className="text-sm">Click to select APK / IPA file</p>
                <p className="text-xs mt-0.5 opacity-60">Max 200 MB</p>
              </div>
            )}
          </div>

          <div>
            <label className="text-xs text-muted-foreground mb-1 block">Release Notes (optional)</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="What's new in this version..."
              rows={2}
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm resize-none focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>

          {/* Progress bar */}
          {uploading && (
            <div className="space-y-1">
              <div className="h-1.5 w-full rounded-full bg-muted overflow-hidden">
                <div
                  className="h-full bg-primary rounded-full transition-all duration-300"
                  style={{ width: `${uploadPct}%` }}
                />
              </div>
              <p className="text-xs text-muted-foreground text-right">{uploadPct}%</p>
            </div>
          )}

          <Button
            type="submit"
            disabled={uploading || !file || !version.trim()}
            className="w-full h-10 gap-2 text-sm font-semibold"
          >
            {uploading ? <RefreshCw className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
            {uploading ? `Uploading… ${uploadPct}%` : 'Upload Release'}
          </Button>
        </motion.form>

        {/* ── Release history ── */}
        <div className="space-y-3">
          <h2 className="text-sm font-semibold">Release History</h2>

          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 rounded-xl bg-muted animate-pulse" />
              ))}
            </div>
          ) : releases.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-8 text-center text-muted-foreground text-sm">
              No releases yet — upload your first APK above.
            </div>
          ) : (
            releases.map(r => (
              <motion.div
                key={r.id}
                className={`rounded-xl border p-4 flex flex-col md:flex-row md:items-center gap-3
                  ${r.is_latest ? 'border-primary/30 bg-primary/5' : 'border-border bg-card'}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <div className="flex items-center gap-3 flex-1 min-w-0">
                  <div className={`h-9 w-9 shrink-0 rounded-xl flex items-center justify-center
                    ${r.platform === 'android' ? 'bg-green-500/10' : 'bg-blue-500/10'}`}>
                    <FileArchive className={`h-4 w-4 ${r.platform === 'android' ? 'text-green-500' : 'text-blue-500'}`} />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-bold text-sm">v{r.version}</span>
                      <Badge variant="secondary" className="text-[10px] capitalize">{r.platform}</Badge>
                      {r.is_latest && <Badge className="text-[10px] bg-primary/20 text-primary border-primary/30">Latest</Badge>}
                    </div>
                    <div className="flex items-center gap-3 mt-0.5 text-[11px] text-muted-foreground flex-wrap">
                      <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{fmtDate(r.created_at)}</span>
                      <span>{fmtBytes(r.file_size_bytes)}</span>
                      <span className="flex items-center gap-1"><Download className="h-3 w-3" />{r.downloads.toLocaleString()} downloads</span>
                    </div>
                    {r.release_notes && <p className="text-xs text-muted-foreground mt-1 truncate">{r.release_notes}</p>}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  {r.download_url && (
                    <a href={r.download_url} target="_blank" rel="noopener noreferrer">
                      <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5">
                        <ArrowDownToLine className="h-3.5 w-3.5" />Download
                      </Button>
                    </a>
                  )}
                  {!r.is_latest && (
                    <Button variant="outline" size="sm" className="h-8 text-xs gap-1.5" onClick={() => setAsLatest(r)}>
                      <CheckCircle2 className="h-3.5 w-3.5" />Set Latest
                    </Button>
                  )}
                  <Button
                    variant="ghost" size="sm"
                    className="h-8 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                    onClick={() => handleDelete(r)}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </motion.div>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
