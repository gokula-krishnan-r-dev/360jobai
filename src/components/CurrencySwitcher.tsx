import React from 'react';
import { useCurrency, SUPPORTED_CURRENCIES } from '@/contexts/CurrencyContext';
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';

export default function CurrencySwitcher() {
  const { currency, setCurrency } = useCurrency();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="ghost" size="sm" className="gap-1.5 px-2 text-muted-foreground hover:text-foreground">
          {/* Show active currency symbol instead of hardcoded $ */}
          <span className="text-sm font-semibold shrink-0">{currency.symbol}</span>
          {/* Show text only at lg+ to save space at md→lg (iPad/tablet landscape) */}
          <span className="hidden lg:inline text-sm">{currency.flag} {currency.code}</span>
          <span className="lg:hidden text-sm">{currency.flag}</span>
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="max-h-72 overflow-y-auto min-w-[180px]">
        {SUPPORTED_CURRENCIES.map(c => (
          <DropdownMenuItem
            key={c.code}
            onSelect={() => setCurrency(c.code)}
            className={`gap-2 cursor-pointer ${currency.code === c.code ? 'text-primary font-medium' : ''}`}
          >
            <span>{c.flag}</span>
            <span className="flex-1">{c.name}</span>
            <span className="text-xs text-muted-foreground">{c.code}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
