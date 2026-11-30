export default function FormField({
  label,
  id,
  hint,
  error,
  icon: Icon,
  className = '',
  ...props
}) {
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
          aria-invalid={Boolean(error)}
          className={`w-full rounded-xl border bg-white py-3 pr-4 text-sm text-espresso shadow-sm transition placeholder:text-stone-400 focus:outline-none focus:ring-2 ${
            Icon ? 'pl-11' : 'pl-4'
          } ${
            error
              ? 'border-red-300 focus:border-red-400 focus:ring-red-200/60'
              : 'border-stone-300/90 focus:border-crust focus:ring-crust/25'
          }`}
          {...props}
        />
      </div>
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-red-600">{error}</p>
      ) : (
        hint && <p className="mt-1.5 text-xs text-stone-500">{hint}</p>
      )}
    </div>
  );
}
