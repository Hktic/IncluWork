import type { InputProps } from "./InputPropsInterface.ts";

function NameInput({ value, onChange }: InputProps)
{
    return(<input aria-label="Ime" type = "text" value={value} onChange={(e) => onChange(e.target.value)} placeholder = "Ime" />);
}

export default NameInput