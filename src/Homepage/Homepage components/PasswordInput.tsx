import type { InputProps } from "./InputPropsInterface.ts";

function PasswordInput({ value, onChange }: InputProps)
{
    return(
        <input aria-label="Lozinka" type = "password" value={value} onChange={(e) => onChange(e.target.value)} placeholder = "Lozinka"/>
    );

}

export default PasswordInput