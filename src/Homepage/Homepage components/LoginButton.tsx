interface ButtonProps {
  disabled?: boolean;
}

function LoginButton({ disabled }: ButtonProps) {
  return (
    <button type="submit" disabled={disabled}>
      {disabled ? "Prijavljujem..." : "Prijavi se"}
    </button>
  );
}

export default LoginButton;