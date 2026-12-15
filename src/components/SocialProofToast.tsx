import React, { useEffect, useState } from 'react';
import { Briefcase, CheckCircle2, UserPlus, X } from 'lucide-react';

const FAKE_NAMES = ['Rahul', 'Priya', 'Vikram', 'Neha', 'Siddharth', 'Anjali', 'Aryan', 'Sneha', 'Rohan', 'Kavita', 'Amit', 'Pooja', 'Deepak', 'Arjun', 'Simran'];

const ACTIONS = [
  { action: 'just applied for', jobs: ['React Developer', 'Senior Product Manager', 'UI/UX Designer', 'Data Scientist', 'Frontend Engineer', 'Backend Developer', 'Marketing Specialist', 'Full Stack Developer', 'DevOps Engineer', 'Cloud Architect'], icon: Briefcase, color: 'text-blue-400', bg: 'bg-blue-400/10' },
  { action: 'just got hired as', jobs: ['Product Designer', 'Software Engineer', 'Data Analyst', 'HR Executive', 'Project Manager', 'Graphic Designer', 'Sales Manager'], icon: CheckCircle2, color: 'text-green-400', bg: 'bg-green-400/10' },
  { action: 'just joined 360JobAI', jobs: [], icon: UserPlus, color: 'text-purple-400', bg: 'bg-purple-400/10' }
];

export default function SocialProofToast() {
  const [visible, setVisible] = useState(false);
  const [content, setContent] = useState({ name: '', action: '', target: '', icon: Briefcase, color: '', bg: '' });

  useEffect(() => {
    const triggerNext = () => {
      // Random delay between 15 and 35 seconds
      const nextDelay = Math.floor(Math.random() * 20000) + 15000;
      
      setTimeout(() => {
        const name = FAKE_NAMES[Math.floor(Math.random() * FAKE_NAMES.length)];
        const actionObj = ACTIONS[Math.floor(Math.random() * ACTIONS.length)];
        
        let target = '';
        if (actionObj.jobs.length > 0) {
          target = actionObj.jobs[Math.floor(Math.random() * actionObj.jobs.length)];
        }
        
        setContent({
          name,
          action: actionObj.action,
          target,
          icon: actionObj.icon,
          color: actionObj.color,
          bg: actionObj.bg
        });
        
        setVisible(true);
        
        // Hide after 5 seconds
        setTimeout(() => {
          setVisible(false);
          triggerNext();
        }, 5000);
      }, nextDelay);
    };

    // Initial trigger after 3 seconds
    const initialTimer = setTimeout(() => {
      triggerNext();
    }, 3000);

    return () => clearTimeout(initialTimer);
  }, []);

  if (!visible) return null;

  const Icon = content.icon;

  return (
    <div className="fixed bottom-4 left-4 z-50 animate-in slide-in-from-bottom-5 fade-in duration-300">
      <div className="flex items-start gap-3 bg-slate-900/90 backdrop-blur-md border border-white/10 shadow-lg rounded-xl p-3 max-w-[300px]">
        <div className={`p-2 rounded-full shrink-0 ${content.bg} ${content.color}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="flex-1 min-w-0 pr-4">
          <p className="text-xs text-white/90 leading-tight">
            <span className="font-semibold text-white">{content.name}</span> {content.action} <span className="font-medium text-cyan-400">{content.target}</span>
          </p>
          <p className="text-[10px] text-white/40 mt-1">Just now</p>
        </div>
        <button 
          onClick={() => setVisible(false)}
          className="absolute top-2 right-2 text-white/30 hover:text-white/70 transition-colors"
        >
          <X className="h-3 w-3" />
        </button>
      </div>
    </div>
  );
}
