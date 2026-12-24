interface ButtonProps {
  disabled?: boolean;
}


function LoginButton({ disabled }: ButtonProps)
{
    
     return( 
     <button type= "submit" disabled={disabled}> {disabled ? "Kreiram..." : "Kreiraj račun"} </button>
    );
}

export default LoginButton