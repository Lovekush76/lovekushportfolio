import { useState } from 'react';
import { Check, Copy, ExternalLink, Mail, MapPin, Phone } from 'lucide-react';
import { PROFILE } from '../data/resume';
import { HudReveal } from './HudReveal';

interface ContactFooterProps {
  onTriggerGatedContact: () => void;
}

export function ContactFooter({ onTriggerGatedContact }: ContactFooterProps) {
  const [copiedField, setCopiedField] = useState<'email' | 'phone' | null>(null);

  const copyValue = async (field: 'email' | 'phone', value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      setTimeout(() => setCopiedField(null), 2000);
    } catch {
      onTriggerGatedContact();
    }
  };

  return (
    <footer className="border-t border-slate-800/80 bg-slate-950/60">
      <div className="mx-auto max-w-7xl px-4 pt-4 pb-2.5 sm:px-6 lg:px-8">
        <HudReveal direction="up" delayMs={40}>
          <div className="glass-panel hud-corners rounded-2xl p-5 sm:p-6">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <div className="font-mono text-xs uppercase tracking-wider text-emerald-400">
                  Direct Contact · {PROFILE.location}
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-white">
                  Connect with {PROFILE.name}
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Open to backend, full-stack, and AI systems engineering conversations.
                </p>
              </div>

              <div className="flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={onTriggerGatedContact}
                  className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400 px-4 py-2.5 text-xs font-bold text-slate-950 transition hover:brightness-110 cursor-pointer"
                >
                  <Mail className="h-4 w-4" />
                  Send Direct Message
                </button>

                <button
                  type="button"
                  onClick={() => copyValue('email', PROFILE.email)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 font-mono text-xs text-slate-200 transition hover:border-emerald-500/50 cursor-pointer"
                >
                  {copiedField === 'email' ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Mail className="h-4 w-4 text-emerald-400" />
                  )}
                  {PROFILE.email}
                  <Copy className="h-3.5 w-3.5 text-slate-500" />
                </button>

                <button
                  type="button"
                  onClick={() => copyValue('phone', PROFILE.phone)}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 font-mono text-xs text-slate-200 transition hover:border-sky-500/50 cursor-pointer"
                >
                  {copiedField === 'phone' ? (
                    <Check className="h-4 w-4 text-emerald-400" />
                  ) : (
                    <Phone className="h-4 w-4 text-sky-400" />
                  )}
                  {PROFILE.phone}
                  <Copy className="h-3.5 w-3.5 text-slate-500" />
                </button>

                <a
                  href={PROFILE.links.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5 font-mono text-xs text-slate-300 transition hover:border-sky-400/50 hover:text-sky-300"
                >
                  LinkedIn
                  <ExternalLink className="h-3.5 w-3.5 text-sky-400" />
                </a>

                <a
                  href={PROFILE.links.github}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/70 px-4 py-2.5 font-mono text-xs text-slate-300 transition hover:border-cyan-400/50 hover:text-cyan-300"
                >
                  GitHub
                  <ExternalLink className="h-3.5 w-3.5 text-cyan-400" />
                </a>
              </div>
            </div>

            <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-800/80 pt-3 text-xs text-slate-500">
              <span className="inline-flex items-center gap-1.5">
                <MapPin className="h-3.5 w-3.5" />
                {PROFILE.location}
              </span>
              <span className="font-mono">
                Grounded strictly in verified resume data · Gate-First Agent Engine
              </span>
            </div>
          </div>
        </HudReveal>
      </div>
    </footer>
  );
}
