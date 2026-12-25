import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router";
import "./Homepage.css";
import Header from "./Header.tsx";
import NeedsInput from "./Homepage components/NeedsInput.tsx";
import {
  Logo,
  EmailInput,
  NameInput,
  SurnameInput,
  PasswordInput,
  PasswordInputRepeat,
  LoginButton,
  RegisterButton,
  LoginRegisterPrompt,
  EnterWithoutAcc,
  UserTypeInput, type UserType,
  LocationInput,
  PhoneNumberInput,
  CompanyNameInput,
} from "./Homepage components/HomepageComponents.ts";

function Homepage() {
  const navigate = useNavigate();

  const [userType, setUserType] = useState<UserType>("employer");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [passwordRepeat, setPasswordRepeat] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [phoneNumber, setPhoneNumber] = useState("");
  const [location, setLocation] = useState("");
  const [needs, setNeeds] = useState<string[]>([]);
  const [about, setAbout] = useState("");

  const [isLogin, setIsLogin] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (!isLogin && password !== passwordRepeat) {
      setError("Lozinke se ne podudaraju.");
      return;
    }

    setSubmitting(true);
    try {
      const endpoint = isLogin ? "/api/login" : "/api/register";
      const body = isLogin
        ? { email, password }
        : userType === "employer"
          ? { email, password, phoneNumber, location, type: userType, companyName } 
          : { email, password, phoneNumber, location, type: userType, name, surname, needs, about }; 
          

      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Zahtjev nije uspio.");
        return;
      }

      localStorage.setItem("user", JSON.stringify(data));
      navigate("/feed");
    } catch {
      setError("Greška pri povezivanju sa serverom.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <Header />

      <div id="logo-input-div">
        <div id="logoDiv">
          <Logo />
        </div>

        <form id="inputDiv" onSubmit={handleSubmit}>
          {!isLogin && <UserTypeInput value={userType} onChange={setUserType} />}
          <EmailInput value={email} onChange={setEmail} />

          {!isLogin && (
            <>
              {userType === "employer" && (
                <CompanyNameInput value={companyName} onChange={setCompanyName} />
              )}
              {userType === "employee" && (
                <>
                  <NameInput value={name} onChange={setName} />
                  <SurnameInput value={surname} onChange={setSurname} />
                </>
              )}
            </>
          )}

          <PasswordInput value={password} onChange={setPassword} />

          {!isLogin && (
            <>
              <PasswordInputRepeat value={passwordRepeat} onChange={setPasswordRepeat} />
              <PhoneNumberInput value={phoneNumber} onChange={setPhoneNumber} />
              <LocationInput value={location} onChange={setLocation} />
              {userType === "employee" && <NeedsInput value={needs} onChange={setNeeds} />}
                            {userType === "employee" && (
                <label>
                  O meni (neobavezno, vidljivo svima)
                  <textarea
                    value={about}
                    onChange={(e) => setAbout(e.target.value)}
                    maxLength={200}
                    rows={4}
                    style={{ display: "block", width: "100%" }}
                  />
                  {about.length}/200
                </label>
              )}
            </>
          )}

          {error && <p className="error">{error}</p>}

          <LoginRegisterPrompt
            isLogin={isLogin}
            onToggle={() => {
              setIsLogin((prev) => !prev);
              setError("");
            }}
          />
          {!isLogin && <RegisterButton disabled={submitting} />}
          {isLogin && <LoginButton disabled={submitting} />}
          <EnterWithoutAcc />
        </form>
      </div>
    </div>
  );
}

export default Homepage;