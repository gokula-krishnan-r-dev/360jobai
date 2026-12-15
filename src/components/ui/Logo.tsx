import React from 'react';
import { Link } from 'react-router-dom';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';

const BRAND_LOGO_URL = 'https://miaoda-conversation-file.s3cdn.medo.dev/user-c66crxlkwiyo/app-cngywefmqxvl/20260725/IMG_1576.png';

interface LogoProps {
  size?: 'sm' | 'md' | 'lg';
  href?: string;
  className?: string;
}

export default function Logo({ size = 'md', href = '/', className = '' }: LogoProps) {
  const [imgError, setImgError] = React.useState(false);

  const heights: Record<string, string> = { 
    sm: 'h-12 md:h-14', 
    md: 'h-14 md:h-16', 
    lg: 'h-20 md:h-24' 
  };

  const content = (
    <span className={`inline-flex items-center shrink-0 ${className}`}>
      {!imgError ? (
        <img
          src={BRAND_LOGO_URL}
          alt="360JOBAi"
          width="180"
          height="64"
          className={`${heights[size]} w-auto object-contain max-w-none`}
          onError={() => setImgError(true)}
        />
      ) : (
        <span className={`font-black tracking-tight text-white/90 flex items-center gap-1.5 ${
          size === 'sm' ? 'text-lg md:text-xl' :
          size === 'md' ? 'text-xl md:text-2xl' :
          'text-2xl md:text-3xl'
        }`}>
          <span className="text-cyan-400">360</span>JobAI
        </span>
      )}
    </span>
  );

  if (!href) return content;
  
  return (
    <Tooltip delayDuration={300}>
      <TooltipTrigger asChild>
        <Link to={href} className="shrink-0">{content}</Link>
      </TooltipTrigger>
      <TooltipContent side="bottom" className="text-xs">
        <p>Go to Home</p>
      </TooltipContent>
    </Tooltip>
  );
}
