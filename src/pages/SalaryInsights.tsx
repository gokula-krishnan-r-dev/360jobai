import React, { useState } from 'react';
import { supabase } from '@/db/supabase';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';
import { TrendingUp, Search, IndianRupee, Building2, MapPin, Info } from 'lucide-react';
import PageMeta from '@/components/common/PageMeta';

const EXPERIENCE_LEVELS = [
  { value: 'all', label: 'All levels' },
  { value: 'entry', label: 'Entry level' },
  { value: 'mid', label: 'Mid level' },
  { value: 'senior', label: 'Senior level' },
  { value: 'lead', label: 'Lead / Manager' },
];

interface SalaryResult {
  median: number;
  p25: number;
  p75: number;
  count: number;
  role: string;
  topCompanies: { company: string; avg: number }[];
  byRole: { role: string; median: number }[];
}

function fmt(n: number) {
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(n);
}

export default function SalaryInsights() {
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [experience, setExperience] = useState('all');
  const [result, setResult] = useState<SalaryResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    setLoading(true);
    setSearched(true);

    let query = supabase
      .from('jobs')
      .select('title, salary_min, salary_max, location, profiles!employer_id(company_name)')
      .ilike('title', `%${title.trim()}%`)
      .eq('status', 'active')
      .not('salary_min', 'is', null)
      .not('salary_max', 'is', null);

    if (location.trim()) query = query.ilike('location', `%${location.trim()}%`);
    if (experience !== 'all') query = query.eq('experience_level', experience);

    const { data } = await query.limit(200);
    setLoading(false);

    if (!data || data.length === 0) { setResult(null); return; }

    type Row = { title: string; salary_min: number; salary_max: number; location: string | null; profiles: { company_name: string | null } | null };
    const rows = data as unknown as Row[];
    const mids = rows.map(r => Math.round((r.salary_min + r.salary_max) / 2)).sort((a, b) => a - b);
    const median = mids[Math.floor(mids.length / 2)];
    const p25 = mids[Math.floor(mids.length * 0.25)];
    const p75 = mids[Math.floor(mids.length * 0.75)];

    // Top paying companies
    const companyMap = new Map<string, number[]>();
    rows.forEach(r => {
      const name = r.profiles?.company_name ?? 'Unknown';
      if (!companyMap.has(name)) companyMap.set(name, []);
      companyMap.get(name)!.push(Math.round((r.salary_min + r.salary_max) / 2));
    });
    const topCompanies = Array.from(companyMap.entries())
      .map(([company, salaries]) => ({ company, avg: Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length) }))
      .sort((a, b) => b.avg - a.avg)
      .slice(0, 5);

    // Related roles comparison
    const titleMap = new Map<string, number[]>();
    rows.forEach(r => {
      const key = r.title.split(' ').slice(0, 3).join(' ');
      if (!titleMap.has(key)) titleMap.set(key, []);
      titleMap.get(key)!.push(Math.round((r.salary_min + r.salary_max) / 2));
    });
    const byRole = Array.from(titleMap.entries())
      .map(([role, salaries]) => ({ role, median: Math.round(salaries.reduce((a, b) => a + b, 0) / salaries.length) }))
      .sort((a, b) => b.median - a.median)
      .slice(0, 6);

    setResult({ median, p25, p75, count: rows.length, role: title, topCompanies, byRole });
  };

  return (
    <div className="min-h-screen bg-background">
      <PageMeta
        title="Salary Insights | 360JobAI — Real Market Pay Data India"
        description="Explore real salary data from thousands of job listings across India. Search by role, location, and experience level to know your market worth."
        keywords="salary insights India, average salary India, pay scale India, salary by role India, IT salary India"
      />
      {/* Hero */}
      <section className="bg-card border-b border-border py-12 md:py-16">
        <div className="mx-auto max-w-3xl px-4 md:px-6 text-center">
          <div className="inline-flex items-center gap-2 rounded-full bg-success/10 px-3 py-1 text-xs font-medium text-success mb-4">
            <TrendingUp className="h-3.5 w-3.5" /> Live Market Data
          </div>
          <h1 className="text-2xl md:text-4xl font-bold text-balance mb-3">Salary Insights</h1>
          <p className="text-muted-foreground text-sm md:text-base text-pretty mb-8">
            Explore real salary data from thousands of job listings. Know your worth.
          </p>

          <form onSubmit={handleSearch} className="bg-background border border-border rounded-xl p-4 md:p-6 text-left space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
              <div className="space-y-1.5 md:col-span-1">
                <Label>Job Title *</Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="e.g. Software Engineer" value={title}
                    onChange={e => setTitle(e.target.value)} className="pl-9" required />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Location</Label>
                <div className="relative">
                  <MapPin className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input placeholder="e.g. Bangalore" value={location}
                    onChange={e => setLocation(e.target.value)} className="pl-9" />
                </div>
              </div>
              <div className="space-y-1.5">
                <Label>Experience Level</Label>
                <Select value={experience} onValueChange={setExperience}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    {EXPERIENCE_LEVELS.map(l => (
                      <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <Button type="submit" className="w-full gap-2" disabled={loading}>
              <TrendingUp className="h-4 w-4" />
              {loading ? 'Analyzing…' : 'Get Salary Insights'}
            </Button>
          </form>
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 md:px-6 py-8 space-y-6">
        {loading && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[...Array(3)].map((_, i) => <Card key={i}><CardContent className="p-5"><Skeleton className="h-24" /></CardContent></Card>)}
          </div>
        )}

        {!loading && searched && !result && (
          <div className="text-center py-16">
            <TrendingUp className="h-12 w-12 mx-auto mb-3 text-muted-foreground/30" />
            <p className="font-semibold">No salary data found</p>
            <p className="text-sm text-muted-foreground mt-1">Try a broader job title or different location</p>
          </div>
        )}

        {result && (
          <>
            {/* Summary cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { label: '25th Percentile', value: fmt(result.p25), sub: 'Entry range', color: 'text-muted-foreground' },
                { label: 'Median Salary', value: fmt(result.median), sub: `Based on ${result.count} listings`, color: 'text-success', highlight: true },
                { label: '75th Percentile', value: fmt(result.p75), sub: 'Senior range', color: 'text-muted-foreground' },
              ].map(card => (
                <Card key={card.label} className={card.highlight ? 'border-emerald-500/40 shadow-sm shadow-emerald-500/10' : ''}>
                  <CardContent className="p-5 text-center">
                    <div className="flex items-center justify-center gap-1 mb-1">
                      <IndianRupee className={`h-4 w-4 ${card.color}`} />
                      <span className={`text-2xl font-bold ${card.color}`}>{card.value}</span>
                    </div>
                    <p className="text-xs font-semibold text-foreground">{card.label}</p>
                    <p className="text-[11px] text-muted-foreground mt-0.5">{card.sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Chart — roles comparison */}
            {result.byRole.length > 1 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <TrendingUp className="h-4 w-4 text-primary" /> Role Salary Comparison
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="w-full min-w-0 overflow-hidden h-56">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={result.byRole} margin={{ left: 8, right: 8, top: 4, bottom: 40 }}>
                        <XAxis dataKey="role" tick={{ fontSize: 10 }} angle={-20} textAnchor="end" interval={0} />
                        <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${(v / 1000).toFixed(0)}k`} />
                        <Tooltip formatter={(v: number) => fmt(v)} labelFormatter={l => `Role: ${l}`} />
                        <Bar dataKey="median" radius={[4, 4, 0, 0]}>
                          {result.byRole.map((_, i) => (
                            <Cell key={i} fill={i === 0 ? 'hsl(var(--primary))' : 'hsl(var(--primary)/0.4)'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Top paying companies */}
            {result.topCompanies.length > 0 && (
              <Card>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <Building2 className="h-4 w-4 text-primary" /> Top Paying Companies
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {result.topCompanies.map((c, i) => (
                    <div key={c.company} className="flex items-center justify-between gap-3 rounded-lg p-2 hover:bg-muted/40 transition-colors">
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="h-7 w-7 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-xs font-bold text-primary">
                          {i + 1}
                        </div>
                        <span className="text-sm font-medium truncate">{c.company}</span>
                      </div>
                      <span className="text-sm font-semibold text-success shrink-0">{fmt(c.avg)}</span>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {/* Note: User agrees to terms during registration */}
            <div className="flex items-start gap-2 rounded-lg border border-border bg-muted/30 p-3 text-xs text-muted-foreground">
              <Info className="h-4 w-4 shrink-0 mt-0.5" />
              <span>Salary data is sourced from active job postings on 360JobAI and represents advertised ranges. Actual compensation may vary based on experience, benefits, and negotiation.</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
