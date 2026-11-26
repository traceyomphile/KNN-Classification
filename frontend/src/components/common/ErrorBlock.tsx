
import { AlertTriangle, ArrowLeft } from 'lucide-react'

export default function ErrorBlock({ message, onBack }: { message: string; onBack: () => void }) {
  return (
    <div className="max-w-md mx-auto text-center">
      <AlertTriangle className="mx-auto text-coral mb-4" size={28} />
      <p className="font-display text-xl text-paper mb-2">Analysis failed</p>
      <p className="text-mist text-sm mb-6">{message}</p>
      <button
        onClick={onBack}
        className="rounded-xl border border-line px-6 py-3 text-mist hover:border-cyan hover:text-cyan transition-colors font-display"
      >
        <ArrowLeft size={16} className="inline mr-2" /> Back to parameters
      </button>
    </div>
  )
}