import { Link2 } from 'lucide-react';

export default function Logo({ dark = false, size = 'md' }) {
  const iconSize = size === 'sm' ? 'w-7 h-7' : 'w-8 h-8';
  const textSize = size === 'sm' ? 'text-base' : 'text-lg';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <div
        className={`${iconSize} rounded-xl bg-[#1463FF] flex items-center justify-center shadow-sm shadow-[#1463FF]/30`}
      >
        <Link2 className="w-4 h-4 text-white" strokeWidth={2.5} />
      </div>
      <span
        className={`${textSize} font-bold tracking-tight ${
          dark ? 'text-white' : 'text-[#101010]'
        }`}
      >
        LINK<span className="text-[#1463FF]">FLOW</span>
      </span>
    </div>
  );
}
