import type { InputProps } from "./InputPropsInterface.ts";

function PasswordInputRepeat({ value, onChange }: InputProps)
{
    return(
        <input type = "password" value={value} onChange={(e) => onChange(e.target.value)} placeholder = "Upiši lozinku opet"/>
    );

}

export default PasswordInputRepeat