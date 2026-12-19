import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { isSoundEnabled, subscribeSoundEnabled, toggleSound } from '../utils/sound';

interface SoundToggleButtonProps {
  language: string;
  compact?: boolean;
  className?: string;
}

export const SoundToggleButton: React.FC<SoundToggleButtonProps> = ({
  language,
  compact = false,
  className = '',
}) => {
  const [enabled, setEnabled] = useState<boolean>(() => isSoundEnabled());

  useEffect(() => {
    setEnabled(isSoundEnabled());
    return subscribeSoundEnabled(setEnabled);
  }, []);

  const isEn = language === 'en';
  const label = enabled
    ? isEn
      ? 'Mute sound'
      : 'Silenciar som'
    : isEn
    ? 'Unmute sound'
    : 'Ativar som';

  const shortText = enabled
    ? isEn
      ? 'Sound'
      : 'Som'
    : isEn
    ? 'Muted'
    : 'Mudo';

  return (
    <button
      type="button"
      data-sound-toggle="true"
      onClick={() => toggleSound()}
      aria-label={label}
      aria-pressed={!enabled}
      title={label}
      className={`font-functional text-xs uppercase rounded-full border-2 border-brand-charcoal transition-all shadow-[2px_2px_0px_#080D09] active:translate-y-0.5 cursor-pointer flex items-center justify-center gap-1.5 shrink-0 ${
        enabled
          ? 'bg-brand-butter hover:bg-brand-butter/90 text-brand-charcoal'
          : 'bg-white hover:bg-brand-linen text-brand-charcoal/70'
      } ${compact ? 'w-9 h-9 p-0' : 'px-3 py-1.5'} ${className}`}
    >
      {enabled ? <Volume2 size={14} aria-hidden="true" /> : <VolumeX size={14} aria-hidden="true" />}
      {!compact && <span>{shortText}</span>}
    </button>
  );
};
