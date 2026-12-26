import type { InputProps } from "./InputPropsInterface.ts";

function SurnameInput({ value, onChange }: InputProps)
{
    return(<input aria-label="Prezime" type = "text" value={value} onChange={(e) => onChange(e.target.value)} placeholder = "Prezime" />);
}

export default SurnameInput