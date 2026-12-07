import { useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'

// Every password / code field gets the eye to show what was typed
// (owner, 2026-12-07: "das Auge gehört IMMER in die Passworteingabefelder").
// Pass the input's own props; className styles the input, the eye sits right.
export default function PasswordField({ className = '', wrapperClassName = '', dark = true, ...props }) {
  const [show, setShow] = useState(false)
  return (
    <div className={`relative ${wrapperClassName}`}>
      <input {...props} type={show ? 'text' : 'password'} className={`${className} pr-12`} />
      <button
        type="button"
        onClick={() => setShow(s => !s)}
        aria-label={show ? 'Code verbergen' : 'Code anzeigen'}
        aria-pressed={show}
        className={`absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 ${dark ? 'text-white/60 hover:text-white' : 'text-muted hover:text-ink'}`}
      >
        {show ? <EyeOff size={18} /> : <Eye size={18} />}
      </button>
    </div>
  )
}
