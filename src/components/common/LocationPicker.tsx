import React, { useState, useMemo } from 'react';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { MapPin, ChevronDown, Search, Phone } from 'lucide-react';
import { COUNTRIES, getStates, getCities, type Country } from '@/lib/locationData';

// ─── shared input style ────────────────────────────────────────────────────
const inputStyle: React.CSSProperties = {
  background: 'rgba(255,255,255,0.07)',
  border: '1px solid rgba(139,92,246,0.3)',
  borderRadius: 10,
  color: '#fff',
};

// ─── Searchable dropdown ───────────────────────────────────────────────────
interface DropdownProps {
  label: string;
  placeholder: string;
  value: string;
  options: string[];
  onChange: (v: string) => void;
  disabled?: boolean;
  searchable?: boolean;
  icon?: React.ReactNode;
}

function SelectDropdown({ label, placeholder, value, options, onChange, disabled, searchable, icon }: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query) return options;
    return options.filter(o => o.toLowerCase().includes(query.toLowerCase()));
  }, [options, query]);

  return (
    <div className="relative">
      <Label className="text-sm font-medium text-white/80 mb-1.5 block">{label}</Label>
      <button
        type="button"
        disabled={disabled}
        onClick={() => { setOpen(v => !v); setQuery(''); }}
        className="w-full h-11 flex items-center justify-between px-3 gap-2 text-sm disabled:opacity-50 disabled:cursor-not-allowed"
        style={{ ...inputStyle, color: value ? '#fff' : 'rgba(255,255,255,0.3)' }}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {icon && <span className="shrink-0 opacity-70">{icon}</span>}
          {value || placeholder}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
      </button>

      {open && (
        <div className="absolute z-50 left-0 right-0 mt-1 rounded-xl overflow-hidden shadow-2xl"
          style={{ background: 'rgba(18,10,45,0.98)', border: '1px solid rgba(139,92,246,0.3)' }}>
          {searchable && (
            <div className="p-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
              <div className="relative">
                <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
                <input
                  autoFocus
                  value={query}
                  onChange={e => setQuery(e.target.value)}
                  placeholder="Search…"
                  className="w-full h-8 pl-8 pr-3 text-sm rounded-lg bg-transparent text-white placeholder:text-white/30 outline-none"
                />
              </div>
            </div>
          )}
          <div className="max-h-52 overflow-y-auto">
            {filtered.length === 0 ? (
              <p className="px-3 py-2 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>No results</p>
            ) : filtered.map(opt => (
              <button
                key={opt}
                type="button"
                onClick={() => { onChange(opt); setOpen(false); setQuery(''); }}
                className="w-full text-left px-3 py-2 text-sm transition-colors"
                style={{ color: opt === value ? '#a78bfa' : 'rgba(255,255,255,0.75)', background: opt === value ? 'rgba(124,58,237,0.15)' : 'transparent' }}
                onMouseEnter={e => { if (opt !== value) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = opt === value ? 'rgba(124,58,237,0.15)' : 'transparent'; }}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── Country picker (shows flag + dial code) ──────────────────────────────
interface CountryDropdownProps {
  label: string;
  value: string;  // ISO code
  onChange: (country: Country) => void;
}

function CountryDropdown({ label, value, onChange }: CountryDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const selected = COUNTRIES.find(c => c.code === value);

  const filtered = useMemo(() => {
    if (!query) return COUNTRIES;
    const q = query.toLowerCase();
    return COUNTRIES.filter(c =>
      c.name.toLowerCase().includes(q) || c.dialCode.includes(q)
    );
  }, [query]);

  return (
    <div className="relative">
      <Label className="text-sm font-medium text-white/80 mb-1.5 block">{label}</Label>
      <button
        type="button"
        onClick={() => { setOpen(v => !v); setQuery(''); }}
        className="w-full h-11 flex items-center justify-between px-3 gap-2 text-sm"
        style={{ ...inputStyle, color: selected ? '#fff' : 'rgba(255,255,255,0.3)' }}
      >
        <span className="flex items-center gap-2 min-w-0 truncate">
          {selected ? <>{selected.flag} {selected.name}</> : 'Select country'}
        </span>
        <ChevronDown className="h-4 w-4 shrink-0 opacity-50" />
      </button>

      {open && (
        <div className="absolute z-50 left-0 right-0 mt-1 rounded-xl overflow-hidden shadow-2xl"
          style={{ background: 'rgba(18,10,45,0.98)', border: '1px solid rgba(139,92,246,0.3)' }}>
          <div className="p-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
            <div className="relative">
              <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search country…"
                className="w-full h-8 pl-8 pr-3 text-sm rounded-lg bg-transparent text-white placeholder:text-white/30 outline-none"
              />
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto">
            {filtered.map(c => (
              <button
                key={c.code}
                type="button"
                onClick={() => { onChange(c); setOpen(false); setQuery(''); }}
                className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors"
                style={{ color: c.code === value ? '#a78bfa' : 'rgba(255,255,255,0.75)', background: c.code === value ? 'rgba(124,58,237,0.15)' : 'transparent' }}
                onMouseEnter={e => { if (c.code !== value) (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; }}
                onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = c.code === value ? 'rgba(124,58,237,0.15)' : 'transparent'; }}
              >
                <span className="shrink-0">{c.flag}</span>
                <span className="flex-1 truncate">{c.name}</span>
                <span className="shrink-0 text-xs" style={{ color: 'rgba(255,255,255,0.4)' }}>{c.dialCode}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

// ─── PhoneField: dial-code prefix + number input ──────────────────────────
interface PhoneFieldProps {
  dialCode: string;
  flag: string;
  phone: string;
  onDialCodeChange: (country: Country) => void;
  onPhoneChange: (v: string) => void;
}

export function PhoneField({ dialCode, flag, phone, onDialCodeChange, onPhoneChange }: PhoneFieldProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    if (!query) return COUNTRIES;
    const q = query.toLowerCase();
    return COUNTRIES.filter(c => c.name.toLowerCase().includes(q) || c.dialCode.includes(q));
  }, [query]);

  return (
    <div>
      <Label className="text-sm font-medium text-white/80 mb-1.5 block">
        Contact Number
      </Label>
      <div className="flex gap-2 relative">
        {/* Dial code selector */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => { setOpen(v => !v); setQuery(''); }}
            className="h-11 flex items-center gap-1 px-2 text-sm rounded-[10px] whitespace-nowrap"
            style={{ ...inputStyle, minWidth: 84 }}
          >
            <span>{flag}</span>
            <span className="text-white/70">{dialCode}</span>
            <ChevronDown className="h-3 w-3 opacity-50" />
          </button>
          {open && (
            <div className="absolute z-50 top-full left-0 mt-1 w-64 rounded-xl overflow-hidden shadow-2xl"
              style={{ background: 'rgba(18,10,45,0.98)', border: '1px solid rgba(139,92,246,0.3)' }}>
              <div className="p-2 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
                <div className="relative">
                  <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5" style={{ color: 'rgba(255,255,255,0.4)' }} />
                  <input
                    autoFocus
                    value={query}
                    onChange={e => setQuery(e.target.value)}
                    placeholder="Search…"
                    className="w-full h-8 pl-8 pr-3 text-sm rounded-lg bg-transparent text-white placeholder:text-white/30 outline-none"
                  />
                </div>
              </div>
              <div className="max-h-52 overflow-y-auto">
                {filtered.map(c => (
                  <button
                    key={c.code}
                    type="button"
                    onClick={() => { onDialCodeChange(c); setOpen(false); setQuery(''); }}
                    className="w-full text-left px-3 py-2 text-sm flex items-center gap-2 transition-colors"
                    style={{ color: c.dialCode === dialCode ? '#a78bfa' : 'rgba(255,255,255,0.75)' }}
                    onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background = 'rgba(255,255,255,0.05)'; }}
                    onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background = 'transparent'; }}
                  >
                    <span>{c.flag}</span>
                    <span className="flex-1 truncate text-xs">{c.name}</span>
                    <span className="text-xs shrink-0" style={{ color: 'rgba(255,255,255,0.4)' }}>{c.dialCode}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Phone number input */}
        <div className="relative flex-1 min-w-0">
          <Phone className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4" style={{ color: 'rgba(167,139,250,0.7)' }} />
          <Input
            type="tel"
            value={phone}
            onChange={e => onPhoneChange(e.target.value.replace(/\D/g, ''))}
            placeholder="Phone number"
            className="h-11 pl-9 text-white placeholder:text-white/30"
            style={inputStyle}
            maxLength={15}
            inputMode="numeric"
          />
        </div>
      </div>
    </div>
  );
}

// ─── LocationPicker: country + state + city cascading ─────────────────────
export interface LocationValue {
  countryCode: string;
  countryName: string;
  state: string;
  city: string;
}

interface LocationPickerProps {
  value: LocationValue;
  onChange: (v: LocationValue) => void;
}

export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const states  = useMemo(() => getStates(value.countryCode),         [value.countryCode]);
  const cities  = useMemo(() => getCities(value.countryCode, value.state), [value.countryCode, value.state]);

  const handleCountry = (c: Country) => {
    onChange({ countryCode: c.code, countryName: c.name, state: '', city: '' });
  };
  const handleState = (s: string) => {
    onChange({ ...value, state: s, city: '' });
  };
  const handleCity = (c: string) => {
    onChange({ ...value, city: c });
  };
  const handleCityInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange({ ...value, city: e.target.value });
  };

  return (
    <div className="space-y-3">
      <CountryDropdown
        label="Country"
        value={value.countryCode}
        onChange={handleCountry}
      />

      {states.length > 0 ? (
        <SelectDropdown
          label="State / Province"
          placeholder="Select state"
          value={value.state}
          options={states}
          onChange={handleState}
          disabled={!value.countryCode}
          searchable
          icon={<MapPin className="h-4 w-4" />}
        />
      ) : (
        <div>
          <Label className="text-sm font-medium text-white/80 mb-1.5 block">State / Province</Label>
          <Input
            value={value.state}
            onChange={e => onChange({ ...value, state: e.target.value, city: '' })}
            placeholder="Enter state / province"
            className="h-11 text-white placeholder:text-white/30"
            style={inputStyle}
            disabled={!value.countryCode}
          />
        </div>
      )}

      {cities.length > 0 ? (
        <SelectDropdown
          label="City"
          placeholder="Select city"
          value={value.city}
          options={cities}
          onChange={handleCity}
          disabled={!value.state}
          searchable
          icon={<MapPin className="h-4 w-4" />}
        />
      ) : (
        <div>
          <Label className="text-sm font-medium text-white/80 mb-1.5 block">City</Label>
          <Input
            value={value.city}
            onChange={handleCityInput}
            placeholder="Enter city"
            className="h-11 text-white placeholder:text-white/30"
            style={inputStyle}
            disabled={!value.countryCode}
          />
        </div>
      )}
    </div>
  );
}
