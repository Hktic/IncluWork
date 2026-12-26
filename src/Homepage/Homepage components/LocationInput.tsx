import type { InputProps } from "./InputPropsInterface.ts";

const BOSNIAN_CITIES = [
  "Sarajevo",
  "Banja Luka",
  "Tuzla",
  "Zenica",
  "Mostar",
  "Bijeljina",
  "Prijedor",
  "Brčko",
  "Doboj",
  "Cazin",
  "Zavidovići",
  "Zvornik",
  "Živinice",
  "Bihać",
  "Travnik",
  "Gradiška",
  "Gračanica",
  "Lukavac",
  "Tešanj",
  "Visoko",
  "Goražde"
];

function LocationInput({ value, onChange }: InputProps) {
  return (
    <select aria-label="Grad"
      id="locationInput"
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" disabled>
        Odaberite grad
      </option>
      {BOSNIAN_CITIES.map((city) => (
        <option key={city} value={city}>
          {city}
        </option>
      ))}
    </select>
  );
}

export default LocationInput;