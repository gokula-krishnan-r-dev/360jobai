import { MessageCircle } from 'lucide-react';

const WHATSAPP_URL = 'https://wa.me/918956562443';

export default function WhatsAppButton() {
  return (
    <a
      href={WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat with us on WhatsApp"
      className="fixed bottom-20 md:bottom-6 right-4 z-50 flex items-center justify-center h-10 w-10 rounded-full transition-all duration-200 hover:scale-110 active:scale-95 overflow-hidden"
      style={{
        background: 'linear-gradient(135deg, hsl(270 80% 45%), hsl(285 85% 55%))',
        boxShadow: '0 0 0 1px hsl(270 80% 60% / 0.40), 0 4px 18px hsl(270 80% 55% / 0.50)',
      }}
    >
      {/* AI chat icon */}
      <MessageCircle className="h-5 w-5 text-white shrink-0" strokeWidth={2} />
      {/* Subtle pulse ring */}
      <span
        className="absolute inset-0 rounded-full animate-ping opacity-20"
        style={{ background: 'hsl(270 80% 60%)' }}
      />
    </a>
  );
}
