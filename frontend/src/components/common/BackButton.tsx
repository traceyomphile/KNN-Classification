
import { ArrowLeft } from 'lucide-react'

export default function BackButton({ onClick, label }: { onClick: () => void; label: string }) {
  return (
    <div className="mt-8 text-center">
      <button
        onClick={onClick}
        className="inline-flex items-center gap-2 rounded-xl border border-line px-5 py-2.5 text-mist hover:border-cyan hover:text-cyan transition-colors font-display"
      >
        <ArrowLeft size={16} /> {label}
      </button>
    </div>
  )
}

