import React, { useEffect, useState } from 'react';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Download, FileText, User, Briefcase, GraduationCap,
  Award, Wrench, Calendar, ExternalLink, AlertCircle
} from 'lucide-react';
import { getResumeById } from '@/lib/api';
import type { Resume, Application } from '@/types/types';

interface Props {
  application: Application | null;
  open: boolean;
  onClose: () => void;
}

function Section({ icon, title, children }: { icon: React.ReactNode; title: string; children: React.ReactNode }) {
  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2 border-b border-border pb-1.5">
        <span className="text-primary">{icon}</span>
        <h3 className="text-sm font-semibold">{title}</h3>
      </div>
      {children}
    </div>
  );
}

function DateRange({ start, end, current }: { start: string; end?: string | null; current?: boolean }) {
  const fmt = (d: string) => new Date(d).toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
  return (
    <span className="text-xs text-muted-foreground flex items-center gap-1">
      <Calendar className="h-3 w-3" />
      {fmt(start)} — {current ? 'Present' : end ? fmt(end) : ''}
    </span>
  );
}

export default function ResumePreviewSheet({ application, open, onClose }: Props) {
  const [resume, setResume] = useState<Resume | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState(false);
  // Default to pdf tab if file available, else details
  const [activeTab, setActiveTab] = useState<string>('pdf');

  const applicant = application?.profiles;
  const applicantName = applicant?.full_name || applicant?.email || 'Applicant';

  useEffect(() => {
    if (!open || !application?.resume_id) {
      setResume(null);
      setError(null);
      setPdfError(false);
      return;
    }
    setLoading(true);
    setError(null);
    setPdfError(false);
    getResumeById(application.resume_id)
      .then(r => {
        setResume(r);
        // Default to pdf tab if file_url available, else details
        setActiveTab(r?.file_url ? 'pdf' : 'details');
      })
      .catch(() => setError('Failed to load resume.'))
      .finally(() => setLoading(false));
  }, [open, application?.resume_id]);

  return (
    <Sheet open={open} onOpenChange={v => { if (!v) onClose(); }}>
      <SheetContent
        side="right"
        className="w-full md:w-[680px] max-w-full p-0 flex flex-col"
      >
        {/* Header */}
        <SheetHeader className="px-5 py-4 border-b border-border shrink-0">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary font-semibold text-sm">
                {applicantName[0].toUpperCase()}
              </div>
              <div className="min-w-0">
                <SheetTitle className="text-sm font-semibold truncate">{applicantName}</SheetTitle>
                {applicant?.email && (
                  <p className="text-xs text-muted-foreground truncate">{applicant.email}</p>
                )}
              </div>
            </div>
            {resume?.file_url && (
              <Button size="sm" variant="outline" className="h-7 gap-1.5 text-xs shrink-0" onClick={async () => {
                try {
                  const response = await fetch(resume.file_url!);
                  const blob = await response.blob();
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = `Resume_${resume.id.substring(0, 8)}.pdf`;
                  document.body.appendChild(a);
                  a.click();
                  document.body.removeChild(a);
                  URL.revokeObjectURL(url);
                } catch (err) {
                  console.error('Download failed:', err);
                  window.open(resume.file_url!, '_blank');
                }
              }}>
                <Download className="h-3.5 w-3.5" /> Download PDF
              </Button>
            )}
          </div>
        </SheetHeader>

        {/* Body */}
        <div className="flex-1 min-h-0 overflow-hidden">
          {loading ? (
            <div className="p-5 space-y-4">
              <Skeleton className="h-6 w-48 bg-muted" />
              <Skeleton className="h-40 bg-muted" />
              <Skeleton className="h-32 bg-muted" />
              <Skeleton className="h-24 bg-muted" />
            </div>
          ) : error ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground p-8">
              <AlertCircle className="h-10 w-10 opacity-40" />
              <p className="text-sm font-medium">{error}</p>
              <Button size="sm" variant="outline" onClick={() => {
                if (!application?.resume_id) return;
                setError(null); setLoading(true);
                getResumeById(application.resume_id!)
                  .then(r => setResume(r))
                  .catch(() => setError('Failed to load resume.'))
                  .finally(() => setLoading(false));
              }}>Retry</Button>
            </div>
          ) : !application?.resume_id ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground p-8">
              <FileText className="h-12 w-12 opacity-30" />
              <p className="text-sm font-medium">No resume attached</p>
              <p className="text-xs text-center text-pretty">This applicant did not attach a resume to their application.</p>
            </div>
          ) : !resume ? (
            <div className="flex flex-col items-center justify-center h-full gap-3 text-muted-foreground p-8">
              <FileText className="h-12 w-12 opacity-30" />
              <p className="text-sm font-medium">Resume not found</p>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col h-full">
              <TabsList className="shrink-0 mx-5 mt-3 w-auto self-start">
                <TabsTrigger value="pdf" className="gap-1.5 text-xs" disabled={!resume.file_url}>
                  <FileText className="h-3.5 w-3.5" /> PDF Preview
                </TabsTrigger>
                <TabsTrigger value="details" className="gap-1.5 text-xs">
                  <User className="h-3.5 w-3.5" /> Resume Details
                </TabsTrigger>
              </TabsList>

              {/* PDF Tab */}
              <TabsContent value="pdf" className="flex-1 min-h-0 m-0 p-0">
                {resume.file_url && !pdfError ? (
                  <iframe
                    src={`${resume.file_url}#toolbar=1&navpanes=0`}
                    title="Resume PDF"
                    className="w-full h-full border-0"
                    onError={() => setPdfError(true)}
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center h-full gap-4 p-8 text-muted-foreground">
                    <FileText className="h-12 w-12 opacity-30" />
                    <p className="text-sm font-medium text-center">
                      {resume.file_url ? "Browser couldn't render the PDF inline." : 'No PDF file attached.'}
                    </p>
                    {resume.file_url && (
                      <a href={resume.file_url} target="_blank" rel="noopener noreferrer">
                        <Button size="sm" className="gap-1.5">
                          <ExternalLink className="h-3.5 w-3.5" /> Open in New Tab
                        </Button>
                      </a>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setActiveTab('details')}>
                      View Resume Details Instead
                    </Button>
                  </div>
                )}
              </TabsContent>

              {/* Details Tab */}
              <TabsContent value="details" className="flex-1 min-h-0 m-0 overflow-y-auto">
                <div className="p-5 space-y-6">
                  {/* Title + summary */}
                  <div>
                    <p className="font-semibold text-base">{resume.title}</p>
                    {resume.summary && (
                      <p className="text-sm text-muted-foreground mt-2 leading-relaxed text-pretty">{resume.summary}</p>
                    )}
                  </div>

                  {/* Cover letter */}
                  {application.cover_letter && (
                    <Section icon={<FileText className="h-4 w-4" />} title="Cover Letter">
                      <p className="text-sm text-muted-foreground leading-relaxed italic text-pretty">
                        "{application.cover_letter}"
                      </p>
                    </Section>
                  )}

                  {/* Work Experience */}
                  {resume.work_experience?.length > 0 && (
                    <Section icon={<Briefcase className="h-4 w-4" />} title="Work Experience">
                      <div className="space-y-4">
                        {resume.work_experience.map(exp => (
                          <div key={exp.id} className="space-y-1">
                            <div className="flex items-start justify-between gap-2 flex-wrap">
                              <div>
                                <p className="text-sm font-medium">{exp.title}</p>
                                <p className="text-xs text-muted-foreground">{exp.company}</p>
                              </div>
                              <DateRange start={exp.start_date} end={exp.end_date} current={exp.current} />
                            </div>
                            {exp.description && (
                              <p className="text-xs text-muted-foreground leading-relaxed text-pretty">{exp.description}</p>
                            )}
                          </div>
                        ))}
                      </div>
                    </Section>
                  )}

                  {/* Education */}
                  {resume.education?.length > 0 && (
                    <Section icon={<GraduationCap className="h-4 w-4" />} title="Education">
                      <div className="space-y-3">
                        {resume.education.map(edu => (
                          <div key={edu.id} className="flex items-start justify-between gap-2 flex-wrap">
                            <div>
                              <p className="text-sm font-medium">{edu.degree} in {edu.field}</p>
                              <p className="text-xs text-muted-foreground">{edu.institution}</p>
                            </div>
                            <DateRange start={edu.start_date} end={edu.end_date} />
                          </div>
                        ))}
                      </div>
                    </Section>
                  )}

                  {/* Skills */}
                  {resume.skills?.length > 0 && (
                    <Section icon={<Wrench className="h-4 w-4" />} title="Skills">
                      <div className="flex flex-wrap gap-1.5">
                        {resume.skills.map(skill => (
                          <Badge key={skill} variant="secondary" className="text-xs">{skill}</Badge>
                        ))}
                      </div>
                    </Section>
                  )}

                  {/* Certifications */}
                  {resume.certifications?.length > 0 && (
                    <Section icon={<Award className="h-4 w-4" />} title="Certifications">
                      <div className="space-y-2">
                        {resume.certifications.map(cert => (
                          <div key={cert.id} className="flex items-center justify-between gap-2 flex-wrap">
                            <div>
                              <p className="text-sm font-medium">{cert.name}</p>
                              <p className="text-xs text-muted-foreground">{cert.issuer}</p>
                            </div>
                            <span className="text-xs text-muted-foreground shrink-0">
                              {new Date(cert.date).toLocaleDateString('en-US', { month: 'short', year: 'numeric' })}
                            </span>
                          </div>
                        ))}
                      </div>
                    </Section>
                  )}

                  {/* Empty state */}
                  {!resume.summary &&
                    !resume.work_experience?.length &&
                    !resume.education?.length &&
                    !resume.skills?.length &&
                    !resume.certifications?.length && (
                      <div className="text-center py-8 text-muted-foreground">
                        <FileText className="h-10 w-10 mx-auto mb-3 opacity-30" />
                        <p className="text-sm">Resume has no detailed information yet.</p>
                      </div>
                    )}
                </div>
              </TabsContent>
            </Tabs>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
