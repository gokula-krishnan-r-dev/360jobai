import PageMeta from '@/components/common/PageMeta';
import React, { useEffect, useState } from 'react';
import { supabase } from '@/db/supabase';
import { useAuth } from '@/contexts/AuthContext';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import {
  Award, CheckCircle, XCircle, Clock, Star, ChevronRight,
  Trophy, RotateCcw, Zap,
} from 'lucide-react';

interface Assessment {
  id: string;
  skill_name: string;
  description: string | null;
  category: string | null;
  passing_score: number;
  duration_minutes: number;
}

interface Question {
  id: string;
  assessment_id: string;
  question_text: string;
  options: string[];
  correct_index: number;
  explanation: string | null;
}

interface Badge {
  assessment_id: string;
  score: number;
  earned_at: string;
}

type QuizState = 'idle' | 'active' | 'result';

const CATEGORY_COLORS: Record<string, string> = {
  Frontend: 'bg-primary/10 text-primary border-primary/30',
  Backend:  'bg-success/10 text-success border-success/30',
  Database: 'bg-warning/10 text-warning border-warning/30',
  Data:     'bg-primary/10 text-primary border-primary/30',
  DevOps:   'bg-orange-500/10 text-orange-600 border-orange-500/30',
  Design:   'bg-rose-500/10 text-destructive border-rose-500/30',
  'Soft Skills': 'bg-teal-500/10 text-teal-600 border-teal-500/30',
};

export default function SkillAssessments() {
  const { user } = useAuth();
  const [assessments, setAssessments] = useState<Assessment[]>([]);
  const [badges, setBadges] = useState<Badge[]>([]);
  const [loading, setLoading] = useState(true);

  // Quiz state
  const [quizState, setQuizState] = useState<QuizState>('idle');
  const [activeAssessment, setActiveAssessment] = useState<Assessment | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [currentQ, setCurrentQ] = useState(0);
  const [answers, setAnswers] = useState<(number | null)[]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [showExplanation, setShowExplanation] = useState(false);
  const [score, setScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!user) return;
    let ignore = false;
    (async () => {
      const [asm, bdg] = await Promise.all([
        supabase.from('skill_assessments').select('*').order('category'),
        supabase.from('skill_badges').select('assessment_id, score, earned_at').eq('user_id', user.id),
      ]);
      if (!ignore) {
        setAssessments((asm.data ?? []) as Assessment[]);
        setBadges((bdg.data ?? []) as Badge[]);
        setLoading(false);
      }
    })();
    return () => { ignore = true; };
  }, [user]);

  // Timer
  useEffect(() => {
    if (quizState !== 'active' || timeLeft <= 0) return;
    const id = setInterval(() => setTimeLeft(t => {
      if (t <= 1) { handleFinishQuiz(); clearInterval(id); return 0; }
      return t - 1;
    }), 1000);
    return () => clearInterval(id);
  }, [quizState, timeLeft]);

  const startAssessment = async (assessment: Assessment) => {
    const { data } = await supabase
      .from('skill_questions')
      .select('*')
      .eq('assessment_id', assessment.id)
      .limit(10);
    if (!data || data.length === 0) { toast.error('No questions found for this assessment.'); return; }
    setActiveAssessment(assessment);
    setQuestions(data as unknown as Question[]);
    setAnswers(new Array(data.length).fill(null));
    setCurrentQ(0);
    setSelected(null);
    setShowExplanation(false);
    setTimeLeft(assessment.duration_minutes * 60);
    setQuizState('active');
  };

  const handleSelect = (idx: number) => {
    if (selected !== null) return;
    setSelected(idx);
    setShowExplanation(true);
    const newAnswers = [...answers];
    newAnswers[currentQ] = idx;
    setAnswers(newAnswers);
  };

  const handleNext = () => {
    if (currentQ < questions.length - 1) {
      setCurrentQ(q => q + 1);
      setSelected(answers[currentQ + 1]);
      setShowExplanation(answers[currentQ + 1] !== null);
    } else {
      handleFinishQuiz();
    }
  };

  const handleFinishQuiz = async () => {
    if (!activeAssessment || !user) return;
    const correct = answers.filter((a, i) => a === questions[i]?.correct_index).length;
    const pct = Math.round((correct / questions.length) * 100);
    setScore(pct);
    setQuizState('result');

    const passed = pct >= activeAssessment.passing_score;
    if (passed) {
      await supabase.from('skill_badges').upsert({
        user_id: user.id,
        assessment_id: activeAssessment.id,
        score: pct,
      }, { onConflict: 'user_id,assessment_id' });
      setBadges(prev => {
        const next = prev.filter(b => b.assessment_id !== activeAssessment.id);
        return [...next, { assessment_id: activeAssessment.id, score: pct, earned_at: new Date().toISOString() }];
      });
    }
  };

  const hasBadge = (id: string) => badges.find(b => b.assessment_id === id);
  const getBadgeScore = (id: string) => badges.find(b => b.assessment_id === id)?.score;

  const categories = [...new Set(assessments.map(a => a.category).filter(Boolean))] as string[];

  if (loading) return (
    <div className="p-6 space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {[...Array(6)].map((_, i) => <Card key={i}><CardContent className="p-5"><Skeleton className="h-28" /></CardContent></Card>)}
      </div>
    </div>
  );

  // Quiz active state
  if (quizState === 'active' && activeAssessment && questions.length > 0) {
    const q = questions[currentQ];
    const mins = Math.floor(timeLeft / 60);
    const secs = timeLeft % 60;
    const progress = ((currentQ + (selected !== null ? 1 : 0)) / questions.length) * 100;

    return (
      <div className="min-h-screen bg-background p-4 md:p-8">
        <div className="max-w-2xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-lg">{activeAssessment.skill_name} Assessment</h2>
              <p className="text-xs text-muted-foreground">Question {currentQ + 1} of {questions.length}</p>
            </div>
            <div className={`flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-mono font-semibold
              ${timeLeft < 60 ? 'border-rose-500/40 text-destructive bg-rose-500/10' : 'border-border text-foreground'}`}>
              <Clock className="h-3.5 w-3.5" />
              {mins.toString().padStart(2, '0')}:{secs.toString().padStart(2, '0')}
            </div>
          </div>
          <Progress value={progress} className="mb-6 h-2" />

          <Card>
            <CardContent className="p-6 space-y-5">
              <p className="font-semibold text-base leading-snug">{q.question_text}</p>
              <div className="space-y-2">
                {(q.options as string[]).map((opt, i) => {
                  const isSelected = selected === i;
                  const isCorrect = i === q.correct_index;
                  const showResult = selected !== null;
                  let cls = 'border-border hover:border-primary/60 hover:bg-muted/40';
                  if (showResult && isCorrect) cls = 'border-emerald-500 bg-success/10';
                  else if (showResult && isSelected && !isCorrect) cls = 'border-rose-500 bg-rose-500/10';
                  return (
                    <button
                      key={i}
                      onClick={() => handleSelect(i)}
                      disabled={selected !== null}
                      className={`w-full text-left flex items-center gap-3 rounded-lg border p-3 transition-colors ${cls}`}
                    >
                      <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-bold">
                        {String.fromCharCode(65 + i)}
                      </span>
                      <span className="text-sm flex-1">{opt}</span>
                      {showResult && isCorrect && <CheckCircle className="h-4 w-4 text-success shrink-0" />}
                      {showResult && isSelected && !isCorrect && <XCircle className="h-4 w-4 text-rose-500 shrink-0" />}
                    </button>
                  );
                })}
              </div>

              {showExplanation && q.explanation && (
                <div className="rounded-lg bg-muted/50 border border-border p-3 text-xs text-muted-foreground">
                  <span className="font-semibold text-foreground">Explanation: </span>{q.explanation}
                </div>
              )}

              <Button
                className="w-full"
                onClick={handleNext}
                disabled={selected === null}
              >
                {currentQ < questions.length - 1 ? 'Next Question' : 'Finish Quiz'}
                <ChevronRight className="h-4 w-4 ml-1" />
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  // Quiz result state
  if (quizState === 'result' && activeAssessment) {
    const passed = score >= activeAssessment.passing_score;
    return (
      <div className="min-h-screen bg-background p-4 md:p-8 flex items-center justify-center">
        <div className="max-w-md w-full text-center space-y-6">
          <div className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full ${passed ? 'bg-success/10' : 'bg-rose-500/10'}`}>
            {passed
              ? <Trophy className="h-10 w-10 text-success" />
              : <XCircle className="h-10 w-10 text-rose-500" />
            }
          </div>
          <div>
            <h2 className="text-2xl font-bold">{passed ? 'Badge Earned!' : 'Not Quite'}</h2>
            <p className="text-muted-foreground mt-1">
              {passed
                ? `You passed the ${activeAssessment.skill_name} assessment!`
                : `You scored ${score}%. You need ${activeAssessment.passing_score}% to pass.`
              }
            </p>
          </div>
          <div className={`rounded-xl border p-6 ${passed ? 'border-success/30 bg-success/5' : 'border-rose-500/30 bg-rose-500/5'}`}>
            <div className={`text-5xl font-bold ${passed ? 'text-success' : 'text-destructive'}`}>{score}%</div>
            <p className="text-sm text-muted-foreground mt-1">Passing score: {activeAssessment.passing_score}%</p>
          </div>
          {passed && (
            <div className="flex items-center justify-center gap-2 rounded-full bg-warning/10 border border-warning/30 px-4 py-2">
              <Star className="h-4 w-4 text-warning fill-amber-500" />
              <span className="text-sm font-semibold text-warning">{activeAssessment.skill_name} badge added to your profile</span>
            </div>
          )}
          <div className="flex gap-3 justify-center">
            <Button variant="outline" onClick={() => setQuizState('idle')} className="gap-1.5">
              <Award className="h-4 w-4" /> All Assessments
            </Button>
            {!passed && (
              <Button onClick={() => startAssessment(activeAssessment)} className="gap-1.5">
                <RotateCcw className="h-4 w-4" /> Retry
              </Button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Assessment listing
  return (
    <div className="p-4 md:p-8 max-w-5xl mx-auto space-y-8">
      <PageMeta title="Skill Assessments | 360JobAI" description="Take AI-powered skill assessments to verify your expertise and earn badges on 360JobAI." />
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Award className="h-6 w-6 text-primary" /> Skill Assessments
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          Earn verified badges to showcase your expertise on your profile.
        </p>
      </div>

      {/* Badges earned summary */}
      {badges.length > 0 && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="p-4 flex items-center gap-3">
            <Trophy className="h-8 w-8 text-primary shrink-0" />
            <div>
              <p className="font-semibold text-sm">You've earned {badges.length} badge{badges.length !== 1 ? 's' : ''}!</p>
              <p className="text-xs text-muted-foreground">These appear on your profile and job applications.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Assessments by category */}
      {categories.map(cat => (
        <div key={cat}>
          <h2 className="text-sm font-semibold text-muted-foreground uppercase tracking-widest mb-3">{cat}</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {assessments.filter(a => a.category === cat).map(a => {
              const badge = hasBadge(a.id);
              const catCls = CATEGORY_COLORS[cat] ?? 'bg-muted text-muted-foreground border-border';
              return (
                <Card key={a.id} className={`border transition-all ${badge ? 'border-primary/30 bg-primary/5' : 'border-border hover:border-primary/40 hover:shadow-sm'}`}>
                  <CardContent className="p-4 flex items-start gap-3">
                    <div className={`mt-0.5 flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border text-sm font-bold ${catCls}`}>
                      {a.skill_name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-semibold text-sm">{a.skill_name}</p>
                        {badge && (
                          <span className="flex items-center gap-0.5 text-[10px] font-bold px-2 py-0.5 rounded-full bg-warning/10 text-warning border border-warning/30">
                            <Star className="h-2.5 w-2.5 fill-amber-500" /> {getBadgeScore(a.id)}%
                          </span>
                        )}
                      </div>
                      {a.description && (
                        <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{a.description}</p>
                      )}
                      <div className="flex items-center gap-3 mt-2 text-[11px] text-muted-foreground">
                        <span className="flex items-center gap-1"><Zap className="h-3 w-3" />10 questions</span>
                        <span className="flex items-center gap-1"><Clock className="h-3 w-3" />{a.duration_minutes} min</span>
                        <span className="flex items-center gap-1"><CheckCircle className="h-3 w-3" />{a.passing_score}% to pass</span>
                      </div>
                    </div>
                    <Button
                      size="sm"
                      variant={badge ? 'outline' : 'default'}
                      onClick={() => startAssessment(a)}
                      className="shrink-0 gap-1"
                    >
                      {badge ? <><RotateCcw className="h-3.5 w-3.5" /> Retake</> : <><Zap className="h-3.5 w-3.5" /> Start</>}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
