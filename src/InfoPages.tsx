import { Link } from "react-router";
import type { ReactNode } from "react";
import Header from "./Homepage/Header";

function InfoLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Header />
      <main className="info-page" id="main-content">
        <h1>{title}</h1>
        {children}
        <Link className="primary-link" to="/feed">Istraži zajednicu</Link>
      </main>
    </>
  );
}

export function AboutPage() {
  return (
    <InfoLayout title="O nama">
      <p>IncluWork je studentski projekat koji povezuje osobe s invaliditetom i poslodavce zainteresovane za inkluzivno zapošljavanje u Bosni i Hercegovini.</p>
      <h2>Naša misija</h2>
      <p>Želimo olakšati pronalaženje pristupačnog radnog okruženja i omogućiti kandidatima da predstave svoje znanje, iskustvo i vještine.</p>
      <h2>Kako funkcioniše?</h2>
      <p>Kandidati mogu napraviti profesionalni profil i privatno navesti potrebne prilagodbe. Poslodavci mogu predstaviti kompaniju i navesti uslove rada koje nude. Kandidati mogu pretraživati zajednicu i uporediti svoje potrebe s ponuđenim prilagodbama.</p>
      <h2>Privatnost i transparentnost</h2>
      <p>Potrebe kandidata nisu dio javnog Feeda. Profesionalne informacije i opcionalni poslovni email poslodavca mogu biti javni. Prilagodbe navodi poslodavac; IncluWork ih ne provjerava nezavisno.</p>
      <p>Ovo je demonstracijski prototip, ne služba za zapošljavanje. Za demonstraciju koristite izmišljene podatke.</p>
    </InfoLayout>
  );
}

export function SupportPage() {
  return (
    <InfoLayout title="Korisnička podrška">
      <p>Pronađite odgovore na česta pitanja o korištenju IncluWorka.</p>
      <details><summary>Kako mogu kreirati račun?</summary><p>Na početnoj stranici odaberite tip korisnika, popunite obavezna polja i kreirajte račun.</p></details>
      <details><summary>Kako mogu urediti profil?</summary><p>Prijavite se, otvorite Moj profil, unesite promjene i potvrdite ih trenutnom lozinkom.</p></details>
      <details><summary>Kako mogu pronaći pristupačno radno okruženje?</summary><p>Na profilu označite potrebne prilagodbe. Na stranici zajednice možete filtrirati poslodavce prema tim potrebama. Dostupnost prilagodbi potvrdite direktno s poslodavcem.</p></details>
      <details><summary>Kako mogu kontaktirati poslodavca?</summary><p>Ako je poslodavac omogućio javni poslovni kontakt, kopirajte prikazanu email adresu i pošaljite poruku putem svog email servisa.</p></details>
      <details><summary>Ko može vidjeti moje podatke?</summary><p>Profesionalni podaci i opis profila su javni. Potrebe radnika i privatni kontaktni podaci nisu prikazani u javnom Feedu.</p></details>
      <details><summary>Kako prijaviti problem?</summary><p>Ovo je studentski prototip. Za sada probleme možete prijaviti članovima projektnog tima tokom demonstracije. Poseban sistem podrške još nije implementiran.</p></details>
    </InfoLayout>
  );
}

export function NotFoundPage() {
  return <InfoLayout title="Stranica nije pronađena"><p>Provjerite adresu ili se vratite na <Link to="/">početnu stranicu</Link>.</p></InfoLayout>;
}
