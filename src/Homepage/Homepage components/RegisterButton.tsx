
interface ButtonProps {
  disabled?: boolean;
}

function RegisterButton({ disabled }: ButtonProps) {
  return( 
  <button type= "submit" disabled={disabled}> {disabled ? "Kreiram..." : "Kreiraj račun"} </button>
);
}

export default RegisterButton;