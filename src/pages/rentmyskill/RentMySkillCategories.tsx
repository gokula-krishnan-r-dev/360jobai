import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import {
  Globe, Smartphone, Palette, PenLine, Megaphone, Video,
  ClipboardList, GraduationCap, Camera, Languages, Calculator,
  Scale, Music, Users, Briefcase,
} from 'lucide-react';
import { getCategories } from '@/lib/rentmyskill';
import type { RmsCategory } from '@/lib/rentmyskill';
import { Skeleton } from '@/components/ui/skeleton';

const ICON_MAP: Record<string, React.ReactNode> = {
  Globe: <Globe className="h-6 w-6" />, Smartphone: <Smartphone className="h-6 w-6" />,
  Palette: <Palette className="h-6 w-6" />, PenLine: <PenLine className="h-6 w-6" />,
  Megaphone: <Megaphone className="h-6 w-6" />, Video: <Video className="h-6 w-6" />,
  ClipboardList: <ClipboardList className="h-6 w-6" />, GraduationCap: <GraduationCap className="h-6 w-6" />,
  Camera: <Camera className="h-6 w-6" />, Languages: <Languages className="h-6 w-6" />,
  Calculator: <Calculator className="h-6 w-6" />, Scale: <Scale className="h-6 w-6" />,
  Music: <Music className="h-6 w-6" />, Users: <Users className="h-6 w-6" />,
  Briefcase: <Briefcase className="h-6 w-6" />,
};

export default function RentMySkillCategories() {
  const [categories, setCategories] = useState<RmsCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    getCategories()
      .then(setCategories)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen bg-background">
      <div className="border-b border-border bg-card/40 py-10">
        <div className="container mx-auto px-4 text-center">
          <h1 className="text-3xl font-bold mb-2">Skill Categories</h1>
          <p className="text-muted-foreground">Browse all skill categories and find the right provider.</p>
        </div>
      </div>

      <div className="container mx-auto px-4 py-12">
        {loading ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 12 }).map((_, i) => <Skeleton key={i} className="h-32 rounded-xl" />)}
          </div>
        ) : (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {categories.map(cat => (
              <Link key={cat.id} to={`/rent-my-skill/search?category=${cat.id}`}>
                <Card className="border border-border hover:border-primary/50 hover:shadow-[var(--shadow-hover)] transition-all cursor-pointer h-full">
                  <CardContent className="p-6 flex flex-col items-center text-center gap-3">
                    <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-primary/10 text-primary">
                      {ICON_MAP[cat.icon ?? ''] ?? <Briefcase className="h-6 w-6" />}
                    </div>
                    <div>
                      <p className="font-semibold text-sm">{cat.name}</p>
                      {cat.description && (
                        <p className="text-xs text-muted-foreground mt-1 line-clamp-2">{cat.description}</p>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
