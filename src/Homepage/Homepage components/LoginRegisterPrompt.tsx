interface LoginRegisterPromptProps {
  isLogin: boolean;
  onToggle: () => void;
}

function LoginRegisterPrompt({ isLogin, onToggle }: LoginRegisterPromptProps) {
  return (
    <button type="button" onClick={onToggle}>
        {isLogin ? "Nemaš račun? Registruj se" : "Već imaš račun? Prijavi se"}
    </button>
  );
}

export default LoginRegisterPrompt;