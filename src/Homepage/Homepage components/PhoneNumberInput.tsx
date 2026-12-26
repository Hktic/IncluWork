import type { InputProps } from "./InputPropsInterface.ts";

function PhoneNumberInput({ value, onChange }: InputProps)
{
    return(
        <input aria-label="Broj telefona" type = "tel" value={value} onChange={(e) => onChange(e.target.value)} placeholder = "Unesite broj telefona" />
    )
}

export default PhoneNumberInput