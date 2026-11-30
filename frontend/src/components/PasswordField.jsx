import { useState } from 'react';
import { Eye, EyeOff, Lock } from 'lucide-react';

export default function PasswordField({
  label,
  id,
  hint,
  error,
  icon: Icon = Lock,
  className = '',
  ...props
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={className}>
      <label
        htmlFor={id}
        className="mb-1.5 block text-sm font-medium text-stone-700"
      >
        {label}
      </label>
      <div className="relative">
        {Icon && (
          <Icon className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
        )}
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          aria-invalid={Boolean(error)}
          className={`w-full rounded-xl border bg-white py-3 pr-11 text-sm text-espresso shadow-sm transition placeholder:text-stone-400 focus:outline-none focus:ring-2 ${
            Icon ? 'pl-11' : 'pl-4'
          } ${
            error
              ? 'border-red-300 focus:border-red-400 focus:ring-red-200/60'
              : 'border-stone-300/90 focus:border-crust focus:ring-crust/25'
          }`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-stone-400 transition hover:text-crust-dark focus:outline-none focus-visible:ring-2 focus-visible:ring-crust/40"
          aria-label={visible ? 'Masquer le mot de passe' : 'Afficher le mot de passe'}
        >
          {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>
      )}
    </div>
  );
}
