import type { InputProps } from "./InputPropsInterface.ts";

function EmailInput({ value, onChange }: InputProps) 
{
  return (
    <input aria-label="Email adresa" type="email" value={value} onChange={(e) => onChange(e.target.value)} placeholder="Email" />
  );
}

export default EmailInput;