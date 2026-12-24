import type { InputProps } from "./InputPropsInterface.ts";

function CompanyNameInput({ value, onChange}: InputProps)
{
    return(<input type = "text" value={value} onChange={(e) => onChange(e.target.value)}  placeholder = "Ime preduzeća" />);
}

export default CompanyNameInput