import { useState } from "react";

const NEEDS = [
  "Pristup za invalidska kolica",
  "Rad od kuće",
  "Podrška za čitač ekrana",
  "Pisana komunikacija",
  "Znakovni jezik",
  "Fleksibilno radno vrijeme",
  "Pisana uputstva korak po korak"
];

interface NeedsInputProps {
  legend?: string;
  value: string[];
  onChange: (value: string[]) => void;
}

function NeedsInput({ value, onChange, legend = "Potrebe na poslu (neobavezno, nisu javne)" }: NeedsInputProps) {
  const selected = value.filter((need) => NEEDS.includes(need));
  const other = value.find((need) => !NEEDS.includes(need)) ?? "";
  const [showOther, setShowOther] = useState(other !== "");

  const update = (checked: string[], text: string) =>
    onChange(text ? [...checked, text] : checked);

  return (
    <fieldset>
      <legend>{legend}</legend>

      {NEEDS.map((need) => (
        <label key={need} style={{ display: "block" }}>
          <input
            type="checkbox"
            checked={selected.includes(need)}
            onChange={(e) =>
              update(
                e.target.checked ? [...selected, need] : selected.filter((n) => n !== need),
                other,
              )
            }
          />{" "}
          {need}
        </label>
      ))}

      <label style={{ display: "block" }}>
        <input
          type="checkbox"
          checked={showOther}
          onChange={(e) => {
            setShowOther(e.target.checked);
            if (!e.target.checked) update(selected, "");
          }}
        />{" "}
        Nešto drugo
      </label>

      {showOther && (
        <input
          type="text"
          aria-label="Upišite šta vam treba"
          placeholder="Upišite šta vam treba"
          maxLength={100}
          value={other}
          onChange={(e) => update(selected, e.target.value)}
        />
      )}
    </fieldset>
  );
}

export default NeedsInput;