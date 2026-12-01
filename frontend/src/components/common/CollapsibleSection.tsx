import { useId, useState } from 'react'
import type { ReactNode } from 'react'
import { ChevronDown } from 'lucide-react'

interface Props {
  title: ReactNode
  description?: ReactNode
  children: ReactNode
  defaultOpen?: boolean
  open?: boolean
  onOpenChange?: (open: boolean) => void
  className?: string
  // Opt in only for expensive charts whose dimensions depend on visibility.
  unmountWhenClosed?: boolean
}

export default function CollapsibleSection({ title, description, children, defaultOpen = false, open, onOpenChange, className = '', unmountWhenClosed = false }: Props) {
  const [localOpen, setLocalOpen] = useState(defaultOpen)
  const expanded = open ?? localOpen
  const id = useId()
  function toggle() {
    const next = !expanded
    if (open === undefined) setLocalOpen(next)
    onOpenChange?.(next)
  }
  return <section className={`cs-section ${className}`}>
    <h3 className="cs-heading"><button type="button" id={`${id}-button`} aria-expanded={expanded} aria-controls={`${id}-body`} onClick={toggle}>
      <span className="cs-title">{title}{description && <span className="cs-description">{description}</span>}</span>
      <ChevronDown className="cs-chevron" size={19} aria-hidden="true"/>
    </button></h3>
    <div className="cs-body" id={`${id}-body`} aria-labelledby={`${id}-button`} hidden={!expanded}>
      {(!unmountWhenClosed || expanded) && children}
    </div>
  </section>
}
