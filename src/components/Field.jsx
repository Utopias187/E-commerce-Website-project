import { useId } from 'react';

/* A labelled input with its error message. */
export default function Field({ label, error, ...input }) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1 block font-medium">{label}</label>
      <input id={id} className="field" aria-invalid={!!error}
             aria-describedby={error ? `${id}-error` : undefined} {...input} />
      {error && <p id={`${id}-error`} className="error text-sm">{error}</p>}
    </div>
  );
}
