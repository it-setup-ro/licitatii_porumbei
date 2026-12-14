# Stare proiect — No.1 & Best Pigeons

**Ultima actualizare:** 25 septembrie 2026
**Site live (test):** http://207.180.241.165:3000
**Cod:** https://github.com/it-setup-ro/licitatii_porumbei (public, branch `main`)
**Credențiale:** `credentiale-acces.md` (local, exclus din git)

> Acest fișier e „unde am rămas". Pentru cerințe și decizii: `research-report.md`, `client-decisions.md`. Pentru securitate: `audit-securitate.md`. Pentru hosting: `cerinte-hosting.md`. Pentru testare manuală: `scenariu-testare.md`.

---

## 1. Ce este, pe scurt

Platformă de licitații de porumbei, în 13 limbi (română, engleză, chineză, japoneză, olandeză, franceză, germană, spaniolă, poloneză, arabă, hindi, gujarati, swahili), construită de la zero: Next.js 16 + PostgreSQL, rulează ca serviciu pe VPS-ul Contabo existent (același server cu Cleanware, complet izolate).

**Stare: funcțională cap-coadă pentru testare.** 184 teste unitare + 297 teste end-to-end, toate verzi (24 sept 2026).

---

## 2. Ce funcționează acum

### Public
- **13 limbi**, alese dintr-o listă în bara de sus (fiecare limbă scrisă în limba ei). Textele site-ului sunt traduse în toate; ce scrie administratorul (titluri, descrieri, articole) apare în română pentru română și în engleză pentru restul. Araba se afișează de la dreapta la stânga, în oglindă. E-mailurile (plată, avizul de 30 min, resetarea parolei, notificări) pleacă în limba contului. Traducerile noi sunt de verificat de vorbitori nativi — termenii de columbofilie sunt cei mai nesiguri
- **Pagina unui lot, în formatul pipa.be**: serie inel · nume · rând scurt de descriere; galerie foto+video; fișa cu serie/an/sex, reprodus de, oferit de; descrierea lungă; pedigree scanat (poză sau PDF); restul informațiilor sub butonul „Toate detaliile"; ofertele — ultimele 3 și „Vezi toate ofertele"
- **Modificarea unui lot** de către crescător (`/account/lots` → Editează): tot, până la prima ofertă; după, doar adăugiri — poze, clipuri și o completare datată la descriere. Schimbarea seriei/anului/sexului/prețului pe un lot public îl trimite înapoi la aprobare. Adminul poate corecta orice, cu urmă în audit
- **Zona de licitație** după brief-ul clientului: „licitație live", preț mare, câți ofertanți și câte oferte, cronometru, stepper − / +, buton pe toată lățimea, preț de rezervă (sumă ascunsă), semne de încredere, bară fixă jos pe telefon
- **Nickname public** în istoricul ofertelor (numele real nu apare niciodată acolo)
- **Porumbei asemănători** la finalul paginii lotului
- **Bară de progres** la încărcarea fișierelor, cu procent și cât s-a trimis din cât
- **Mai multe poze deodată**: pe telefon se deschide galeria (selecție multiplă); pozele mari se micșorează în browser la 2560 px (JPEG) înainte de urcare, iar fiecare fișier urcă separat — unul greșit sau prea mare nu le mai oprește pe celelalte, iar mesajul spune care n-a mers
- **Mărirea pozelor** la clic, inclusiv pedigree-ul (unde scrisul e mărunt)
- **Fișa detaliată a porumbelului** (ca pe pipa): ochi, specializare, constituție (11 rânduri), aripă și penaj (6 rânduri) — toate opționale, afișate sub „Toate detaliile". Lista e în `src/lib/pigeon-traits.ts`
- **Licitații** cu proxy-bidding (plafon secret), anti-sniping (+5 min), actualizare live pe ecranul tuturor fără refresh, închidere automată cu desemnarea câștigătorului și animația stolului de porumbei
- **Preț fix** — cumpărare directă, fără licitație, cu rezervare atomică (al doilea cumpărător primește „Vândut")
- **Produse** — magazin cu categorii, coș (merge și nelogat), checkout cu scădere de stoc
- **Articole** — blog bilingv, cu poze și clipuri
- **Concursuri** — submeniu cu 6 linkuri către site-uri externe (clasamente, UNCR, FRSC, UCP)
- **Meniu de sus scurt** (cerut de client): Acasă, Articole, Curse & Rezultate, Crescători, Licitații, Preț fix, Produse. Articole și Crescători duc direct la pagina lor, fără submeniu; singurul meniu care se desface a rămas Curse & Rezultate (linkuri externe). Informații, Transport și agenți, Despre noi și Contact au rămas doar în subsol
- **Ordinea de pe prima pagină** (cerută de client): hero, ce oferim, **ultimele articole**, **concursurile active**, crescătorii cu licitații active, licitațiile live, cardurile de acțiune, cifrele
- **Concursuri active în carusel**: banda se schimbă singură la 7 secunde, punctele de jos o opresc pe cea aleasă, toată banda duce la concursul afișat, iar lângă ea e linkul către toate concursurile
- **Subcategorii în meniul Curse & Rezultate**: linkurile cu același nume de grup (ex. „OLR") stau strânse sub un titlu care se desface la clic, pe calculator și pe telefon. Grupul se scrie în Administrare → Linkuri, câmpul „Subcategorie"
- **Pagina crescătorului**: povestea lui apare pe câteva rânduri, cu „Citește mai mult", iar sub ea articolele despre el, cele mai noi întâi. Articolul se leagă de crescător din Administrare → Articole, câmpul „Crescătorul"
- **Pagina porumbelului**: istoricul ofertelor s-a mutat în coloana din dreapta, sub „Adaugă la favorite"
- **Prima pagină**: cardul „Vreau să organizez o licitație" (nume, telefon, e-mail, țară/localitate) — cererea se salvează în Administrare → Cereri licitație și pleacă și pe e-mail la adresa de contact; lângă el, cardul „Urmărește-ne", care apare cu rețelele completate în Setări
- **Subsol, la Contact**: e-mail, telefon, adresa completă și programul de funcționare (toate din Setări; cele goale nu apar)
- **Pagina principală după macheta clientului**: hero cu fotografie și deviza scrisă de mână, bandă cu ce oferă platforma, **toți crescătorii cu loturi live** (câte un card pe crescător, cu poza lui, câți porumbei are la licitație și link la licitația lui), licitații live, banda concursului, ultimele articole, cifre reale din baza de date
- **Banda concursului** în forma cerută de client: trofeu, destinația scrisă mare, distanța cu țara, slogan, rubricile Îmbarcare / Lansare / Meteo pe traseu / Primul sosit și butonul auriu. Rubricile se completează din Administrare → Concursuri; cele goale nu apar
- **Pedigree ca filă în galerie** — Foto / Video / Pedigree în același cadru, cu mărire la clic
- **Căutare în antet** (nume, serie, crescător); pe telefon stă în meniul hamburger
- **Pagina Crescători** — lista crescătoriilor, cu poza unui lot al lor, localitate, rating și câte loturi au în licitație
- **Subsol bogat**: despre + rețele sociale, contact, link-uri utile, informații, abonare la noutăți, bandă de jos cu deviza
- **Noutăți pe e-mail** — abonare cu acord GDPR (se păstrează data și textul bifat), dezabonare dintr-un link cu token, listă și export CSV în Administrare
- **Pagini de conținut** — Regulament, Info licitații, Alte info, Transport, Despre noi, Contact (cu formular)
- Bară de sus cu **ora oficială a platformei** (ora serverului — reper comun la închiderea licitațiilor)

### Licitații pe loturi (faza 1 din `CERINTE-LICITATII-PE-PARTI.md` v4)
- **Structura clientului**: licitația unui crescător → până la 5 loturi → până la 20 de porumbei, numerotați „Lotul 1.01". Crescătorul e un profil (nume, localitate, poveste, rezultate), căruia administratorul îi poate face și un cont (vezi „Contul crescătorului")
- **Doar administratorii pun porumbei** (Administrare → Licitații pe loturi). Varianta cu crescătorul care își pune singur porumbeii există, dar e oprită din Setări („breederSelfServiceEnabled")
- **Fiecare lot are ora lui de start și de final și butonul „Start lot"**. Un lot pornit rămâne pornit: orele, prețul și porumbeii nu se mai schimbă. Un lot cu ora de start în viitor devine „Programat" și pornește singur
- **Prelungirea 10 / 10, nelimitată**, setabilă din Setări și înghețată pe lot în momentul pornirii
- **Comisionul se stabilește pe fiecare licitație** (5, 10, 15, 23 %…); plata se face în afara site-ului
- **În lista de licitații, câte un card pe lot**, cu zilele și orele lui („Burca Ionuț – Lotul 1 · 15.09 14:00 → 20.09 21:00"); cardul duce la lotul lui pe pagina licitației
- **Preț fix postat de admin**: în formularul „+ Vinde", comutatorul „Licitație / Preț fix"; cu preț fix rămâne o singură căsuță de preț, iar „Salvează și postează" îl pune imediat la Preț fix, până se vinde. Porumbeii cu preț fix nu mai apar în lista de licitații. Butonul „+ Vinde" rămâne vizibil pentru admini și când crescătorii nu pot lista
- **Lei cu € alături**: moneda platformei pe server e RON; lângă fiecare preț apare echivalentul în euro (card, pagina porumbelului, preț fix, licitația crescătorului, e-mailul de 30 de minute). În formulare, căsuțele de lei și de euro se completează una din cealaltă. Cursul BNR (`curs.bnr.ro`) se ia automat, o dată pe oră; adminul poate pune un curs manual din Setări → „Curs valutar", până apasă „Revino la cursul BNR"
- **Anul porumbelului nu se mai cere și nu se mai afișează** — ajunge seria inelului; anul se deduce din serie pentru uz intern
- **Sexul cu semn**: ♂ Mascul, ♀ Femelă, Pui / nedeterminat
- **Porumbel indisponibil după licitație** (bolnav / mort): licitația merge până la capăt; adminul apasă „Porumbel indisponibil" pe pagina porumbelului, câștigătorul e anunțat, comanda se anulează, pe pagină apare anunțul
- **Bifa de informare la înregistrare** („anunțuri de licitații, notificări, articole și noutăți"): abonează și la noutăți, cu data și textul acordului
- **E-mail pe planul gratuit Brevo (300 / zi)**: avizul de 30 de minute pleacă doar la cei care au licitat; avizul general se poate porni din Setări. Datele SMTP le pune Daniel cu `platform/scripts/set-smtp.sh`
- **Pagina publică a licitației** `/sales/<slug>`: copertă, crescător, câți porumbei, media curentă, loturile pliabile cu cronometru, comutator Grilă / Listă. Loturile în ciornă nu se văd. Pe pagina porumbelului: calea „Licitația › Lotul 1.01" și crescătorul în locul contului de admin
- **Avizul de 30 de minute**: un singur e-mail pe om, oricâte loturi s-ar închide. Cine a licitat primește lista porumbeilor lui și dacă e pe primul loc; cine a bifat avizele primește un aviz general, cu link de dezabonare semnat
- **Conturile noi se aprobă de admin** (Administrare → Conturi de aprobat). Înregistrarea cere nume, telefon, adresă, e-mail și nickname; până la aprobare contul vede tot, dar nu licitează
- **Administratori** se adaugă și se retrag din Administrare → Administratori (nu te poți retrage singur, nici pe ultimul)

### Plata în afara site-ului (faza 2 din `CERINTE-LICITATII-PE-PARTI.md`, capitolul 6)
- **Nu se mai plătește pe site**: butonul „Plătește" și plata simulată au fost scoase
- **Câștigătorul** (și cumpărătorul la preț fix) primește pe site și pe e-mail: porumbelul (Lotul 1.04, nume, serie), suma în lei cu echivalentul în €, datele de plată ale firmei din Setări (denumire, IBAN, bancă), mențiunea că se poate plăti și numerar, regula „porumbeii se predau după plată" și telefonul. Fără IBAN completat, i se spune că datele îi vin de la administrator
- **Administrare → Vânzări și plăți**: toți porumbeii vânduți, pe file (așteaptă plata / plătite / predate / anulate), cu căutare. Butoane: **Plătit** (transfer sau numerar, cu data), **Predat** (cu transportatorul), **Anulează – nu a plătit** (cumpărătorul e anunțat) și retragerea ultimului marcaj, cât porumbelul nu e decontat. Numărul vânzărilor neplătite apare în meniu
- **Decontul**: pe pagina fiecărei licitații de crescător și în Administrare → Deconturi (acolo și prețul fix, pe „Oferit de"). Arată total vândut (doar plătiți), comisionul și suma de plătit crescătorului; neplătiții apar separat. „Marchează decontat" închide suma, iar porumbeii plătiți mai târziu intră în decontul următor. **Descarcă Excel** (.xlsx)
- Fiecare marcaj (plătit, predat, anulat, decont) rămâne în Jurnal

### Cont
- **Înregistrare completă** (după voiajor.net și columbofil.net, cerută de client): persoană fizică sau juridică; nume și prenume, nume de utilizator, e-mail, telefon, parolă; țară și județ din listă, localitate, cod poștal, adresă; la juridică denumirea firmei, CUI (verificat cu cifra de control), Nr. Reg. Com., sediu, plus banca și IBAN opționale. Steluța apare doar pe câmpurile obligatorii
- **Bifa obligatorie „Accept Termenii și condițiile și Politica de confidențialitate"** (se păstrează data și versiunea) și bifa opțională „Doresc să primesc noutăți despre licitații pe email"
- **„Nu sunt robot" fără cont extern**: ALTCHA, verificat pe serverul nostru (fără Google/Cloudflare, fără cookie-uri); cheile se derivă din AUTH_SECRET
- **Autentificare cu e-mailul sau cu numele de utilizator**
- **Termeni și condiții / Politica de confidențialitate** (`/info/termeni-si-conditii`, `/info/politica-de-confidentialitate`), RO + EN, cu legături în subsol. Datele firmei și termenele de garanție se iau automat din Setări ({{firma}}, {{cui}}…); textul se editează din Administrare → Pagini. Forma finală trebuie văzută de un avocat
- Înregistrare, autentificare, cerere de cont crescător (aprobată manual de admin)
- **Datele crescătoriei** (denumire, localitate, prezentare) se corectează din Contul meu. IBAN-ul și CUI-ul nu — o schimbare tăcută de cont bancar e tiparul unei fraude; acelea rămân la admin
- **Parola**: buton de arătat/ascuns la autentificare, înregistrare și resetare; „Am uitat parola" cu link valabil o oră, de unică folosință; schimbarea parolei din Contul meu (cu parola veche)
- Ofertele mele, favorite, cumpărături, vânzări, loturile mele, comenzi magazin, notificări
- **Caseta de cont** (iconița din antet): autentificare/înregistrare când ești delogat; cont + ieșire când ești logat — totul într-un singur loc

### Contul crescătorului
- **Invitația o face administratorul**, din Administrare → Crescători, butonul „Fă-i cont": scrie adresa de e-mail și omul primește un link prin care își pune parola (valabil 7 zile). Dacă adresa are deja cont pe site, acela se leagă de fișă — nimeni nu ajunge cu două conturi. „Trimite iar linkul" retrimite, „Dezleagă" rupe legătura
- **Patru pagini, numai de citit** (în afară de fișă): *Licitațiile mele* (licitația lui, loturile, orele, starea), *Vânzările mele* (porumbelul, prețul, cumpărătorul, starea comenzii), *Decontul meu* (de încasat, comision reținut, încă neplătite, deconturile făcute), *Fișa mea*
- **Ce vede despre cumpărător**: până la plată doar aliasul și suma; după ce administratorul marchează „Plătit", numele și localitatea. Telefonul și adresa completă rămân la administrator, care face transportul
- **Fișa mea** se scrie de crescător: poza, localitatea, țara, povestea și rezultatele (română și engleză) și **aliasul** cu care apare în istoricul ofertelor. Numele crescătorului rămâne al administratorului — de el atârnă titlurile licitațiilor
- **Două e-mailuri, la momentele care contează**: un singur rezumat pe lot când lotul se încheie (câți s-au vândut din câți, totalul, comisionul reținut, cât îi revine, lista porumbeilor cu aliasul cumpărătorului) și o confirmare când administratorul face decontul. Nu pleacă un mesaj pe fiecare porumbel — un lot are până la 20 și s-ar închide toți în câteva minute. Bifa „vreau e-mail” din Fișa mea le oprește pe amândouă
- Nu capătă nimic din administrare: tot ce vede trece prin fișa lui (`Breeder.userId`), niciodată prin rol. Porumbeii la preț fix („oferit de") nu intră aici — doar licitațiile pe loturi

### Admin
- **Istoric tranzacții** — toate vânzările, cu filtre pe perioadă, licitație, stare și căutare; totaluri (câte, cât s-a vândut, comision, cât rămâne crescătorilor), paginare și export Excel pentru contabilitate
- **Comenzi magazin** — până acum comenzile de produse intrau în bază și scădeau stocul, dar nu le vedea nimeni. Acum se văd cu adresa de livrare și se mută prin stări (Plătită / Expediată / Livrată / Anulează); la anulare produsele se întorc în stoc
- **Preț fix** — pagină proprie pentru porumbeii de cumpărat direct, cu „Ascunde de pe site" și „Șterge"
- **Ascundere și ștergere**: un porumbel se poate ascunde (iese din liste, din căutare și de pe pagina lui) sau șterge, dacă n-are oferte și comandă. Un porumbel cu oferte se **retrage**, iar cei care au licitat primesc e-mail în limba lor. O licitație veche se **arhivează** (rămâne în istoric, la cumpărător și în deconturi) și se șterge doar dacă n-a vândut nimic. Loturile ciornă se șterg cu porumbeii lor
- **Ștergeri de conținut** — articole, produse, concursuri, linkuri, transportatori se pot șterge definitiv (produsul cumpărat vreodată nu: acolo rămâne stingerea din listă)
- **Date personale** — mesajele de contact se marchează „rezolvat" și se pot șterge; la fel cererile de licitație și abonații la newsletter (cerința legală de ștergere la cerere)
- **Crescător ascuns** (nu se șterge niciodată: are licitații și articole) și **blocarea unui utilizator** de rea-credință
- **E-mailuri** — se vede dacă mesajul a plecat, ce a răspuns serverul când l-a refuzat și de câte ori s-a încercat; căutare, filtre (trimise / eșuate / neplecate) și buton „Trimite din nou"
- **Paginare și căutare** în listele care creșteau la nesfârșit: jurnal, mesaje, conturi, abonați, cereri, e-mailuri, comenzi magazin, istoric tranzacții
- Buton **Administrare** în bara de sus, pe orice pagină (doar pentru admini)
- **Utilizatori** (căutare + buton „Link de resetare" pentru cine nu primește e-mailul) și **E-mailuri trimise** (jurnalul din care se citesc linkurile cât timp e-mailul nu e conectat)
- **Navigație grupată** în administrare (Moderare / Conținut / Platformă), cu numărul de așteptări lângă fiecare secțiune de moderat: coloană pe calculator, un rând + panoul „Secțiuni" pe telefon
- Setări platformă (~40 de parametri, cu audit trail), aprobare vânzători, moderare loturi și recenzii
- Produse, Articole, Concursuri, Pagini, Linkuri, Mesaje de contact, Newsletter (cu export CSV)
- **Contact & rețele** în Setări (e-mail, telefon, localitate, Facebook, YouTube, Instagram) — apar în subsol doar dacă sunt completate
- **Compozitor de articole** stil rețea socială: titlu + text + foto/video; slug, rezumat și versiunea EN se generează automat
- **Selector de fișiere identic peste tot** (articole, listare porumbel, produse): pe telefon „Fă o poză" / „Filmează" deschid camera; pe calculator doar alegerea din fișiere
- **Formularul de listare** în ordinea cerută: serie/an/sex → nume → descriere → pedigree → foto → video → reprodus de → oferit de → preț; restul pliat sub „Alte detalii"

---

## 3. Ce NU e gata (în ordinea priorității)

**Lipsuri găsite la verificarea pe roluri (24 sept), semnalate clientului:**

- **Transportul din magazin e fix în cod (25 €)**, scris în două locuri care trebuie ținute la fel manual (`api/shop-orders/route.ts` și `app/[locale]/cart/page.tsx`) — ar trebui să fie o setare.
- **Textul de pe prima pagină** (titlu, motto, buton) vine din fișierele de traduceri, nu din administrare — cererea mai veche a clientului, rămasă deschisă.
- **Pagina „Cum funcționează”** e tot din traduceri, spre deosebire de celelalte pagini de informații, care se editează din administrare.
- **Newsletter**: abonații se văd și se exportă, dar nu există trimitere din administrare.

| # | Ce | De ce contează | Cine decide |
|---|---|---|---|
| 1 | **Domeniu + HTTPS** | Acum parolele circulă necriptat. După: `COOKIE_SECURE=true` în `.env` de pe server și **scoaterea liniei `CAPTCHA_DISABLED=1`** (bifa „Nu sunt robot" merge doar pe HTTPS) | Daniel (cumpără domeniul) |
| 2 | **Datele de plată ale firmei** | Plata se face în contul firmei sau numerar (faza 2); fără IBAN în Setări → Facturare (denumire, IBAN, bancă) și telefon în Contact, câștigătorul nu primește contul. Stripe nu mai e necesar | Daniel / clientul |
| 3 | **Schimbă parola PostgreSQL locală** | A fost publică pe GitHub și rămâne în istoricul git | Daniel |
| 4 | **Șterge conturile demo** înainte de public | `admin@nbp.test/admin1234` e scris în README | Daniel |
| 5 | **E-mail real** | Codul e gata: orice e-mail se scrie în Administrare → E-mailuri și, dacă în `.env` există `SMTP_URL` (+ `SMTP_FROM`), pleacă și prin SMTP (`src/lib/mailer.ts`). Merge cu orice furnizor: Brevo, SES, Mailgun, contul firmei. **Resetarea parolei, aprobarea conturilor și avizul de 30 de minute depind de asta** | Daniel (alege furnizorul, pune datele în `.env`) |
| 6 | Avocat (T&C, GDPR) și contabil (TVA, e-Factura, DAC7) | Vezi `client-decisions.md` secțiunea E | Daniel |
| 7 | Upload imagini pe stocare externă (S3) | Doar dacă se trece pe mai multe servere | mai târziu |
| 8 | Redis pentru actualizările live | Doar la scalare pe mai multe instanțe | mai târziu |
| 9 | SMS | Pregătit, dezactivat (decizia D16) | mai târziu |
| 10 | **Oprește uneltele de test** înainte de public | Setări → 🧪 Unelte de test → oprește „Închide în 1 minut". Butonul dispare din Loturi, iar ruta refuză cererile | Daniel |

**La finalul dezvoltării (cerut de Daniel, 15 sept):** după ce se încheie dezvoltarea și toate testele, platforma se împachetează pentru livrare, cu instrucțiuni complete: necesarul tehnic (server, Node, PostgreSQL, domeniu, HTTPS), instalare și actualizare, copii de siguranță, configurarea e-mailului în Brevo (expeditor, cheie SMTP, `scripts/set-smtp.sh`), setările de pornire și conturile de administrator.

**Așteptăm de la client:** fotografia de hero trimisă pe chat (`assets-client/`), datele de contact și linkurile de rețele sociale (se pun în Setări), adresa pentru codul QR din subsol (are sens după ce avem domeniul).

**Rămase deschise din `open-questions.md`:** verificare marcă OSIM/EUIPO (există deja BestPigeons.ro), achiziția domeniului, bugetul SMS.

---

## 4. Comenzi

```bash
# local
cd platform
npm run dev              # http://localhost:3000
npm run db:seed          # readuce datele demo
npm test                 # 54 teste unitare
npm run test:e2e         # 180 teste end-to-end
node scripts/mobile-audit.mjs   # audit de layout pe telefon
```

```bash
# server: publică o schimbare
ssh root@207.180.241.165 "sudo -u nbp -H bash -c 'cd /opt/licitatii-porumbei && git pull origin main && cd platform && npm install --no-audit --no-fund && npx prisma migrate deploy && npx prisma generate && npm run build'"
ssh root@207.180.241.165 "systemctl restart licitatii-porumbei"

# server: readu datele demo
ssh root@207.180.241.165 "bash /opt/licitatii-porumbei/reset-demo.sh"

# server: vezi ce se întâmplă
ssh root@207.180.241.165 "journalctl -u licitatii-porumbei -f"
```

---

## 5. Hartă a codului

```
platform/src/
  app/[locale]/          paginile publice și de cont (toate bilingve)
  app/[locale]/admin/    panoul de administrare
  app/api/               API-ul (auth, bid, buy, cart, upload, admin/*)
  components/            componente partajate
    MediaPicker.tsx      selectorul de fișiere cu cameră — folosit în 3 locuri
    AccountMenu.tsx      caseta de cont (login + logout la un loc)
    TopBar.tsx           bara neagră: limbă, ceas, Administrare
    SiteHeader.tsx       logo, coș, notificări, meniu + hamburger
  lib/
    bidding.ts           logica pură de licitare (testabilă fără bază de date)
    auction-service.ts   tranzacții, race-conditions, închidere automată
    settings.ts          cei ~40 de parametri configurabili din admin
    limits.ts            plafoane și liste de adrese permise
    rate-limit.ts        anti-bruteforce (în memorie; Redis la scalare)
```

---

## 6. Capcane de reținut (lucruri care au mușcat deja)

1. **După `prisma migrate dev`, repornește serverul de dev** — procesul care rulează ține în memorie clientul Prisma vechi și dă erori pe câmpurile noi.
2. **Nu lega cookie-ul `secure` de `NODE_ENV`** — pe HTTP fără SSL, browserul refuză cookie-ul și login-ul pare că „nu ține minte". Există flag separat `COOKIE_SECURE`.
3. **Layout-ul trebuie să fie `force-dynamic`** — altfel modificările făcute în admin (ex. linkuri) nu apar până la următorul build.
4. **Verifică linkurile primite înainte să le pui în cod** — adresa FRSC dată inițial nu exista (`combofila` în loc de `columbofila`).
5. **Agenții de fundal mor dacă aplicația Claude se închide** — scrie pe disc des și fă commit-uri de checkpoint.
6. **Pe Windows, SSH cu parolă nu merge prin OpenSSH standard** — folosește `plink -ssh -batch -pw`.
7. **Testele e2e împart o bază de date** — nu te baza pe numărul exact de înregistrări; testele care creează date pot rula înaintea celor care numără.
8. **CSP `sandbox` pe un PDF îl transformă în descărcare** — Chrome nu-și poate folosi vizualizatorul propriu pe un document sandboxat. Fișierele urcate se servesc cu `default-src 'none'; frame-ancestors 'self'`, nu cu `sandbox`.
9. **`object-src 'none'` din CSP blochează `<object>`** — pentru încadrarea unui PDF folosește `<iframe>`.
10. **`PUBLIC_BASE_URL`** din `.env` intră în linkurile de resetare a parolei. După ce site-ul are domeniu, trebuie schimbat acolo — altfel linkurile trimit oamenii la vechea adresă IP.
11. **Clipurile nu trec prin memorie.** `/api/upload` are două căi: multipart (poze, PDF) și corpul brut al cererii, pentru clipuri. A doua scrie direct pe disc — la 300 MB, citirea în memorie ar fi pus în pericol și celelalte aplicații de pe server.
12. **Pe fluxul live trebuie trimis și minimul următor, nu doar prețul.** Altfel un ecran deschis în altă parte arată prețul nou, dar propune suma veche, iar cine o trimite primește „ofertă prea mică". Liderul are alt minim decât ceilalți: el trebuie să treacă peste propriul plafon secret.
13. **`reset-demo.sh` șterge date reale.** A fost rulat de două ori pe 29 august fără să fie întrebat Daniel, care testa cu poze reale — loturile lui s-au pierdut, pentru că serverul nu avea niciun backup și nici arhivare WAL. Acum comanda cere confirmare scrisă și face o copie înainte. **Nu o rula niciodată fără să întrebi.** Fișierele urcate nu sunt afectate: resetul atinge doar baza de date.

---

## 7. Istoric pe scurt

| Etapă | Ce s-a făcut |
|---|---|
| 9 aug | Research aprobat, 25 decizii client, MVP construit, migrare pe PostgreSQL |
| 10 aug | Deploy pe Contabo, logo real, favicon |
| 11 aug | Upload poze la listare |
| 15 aug | Audit de securitate: 18 probleme, 15 reparate; meniu hamburger; clopoțel |
| 21 aug | Preț fix, magazin, articole, concursuri, pagini de conținut, bară cu ceas; apoi Concursuri → linkuri externe |
| 24 aug | Compozitor de articole cu video; audit mobil; caseta de cont; cameră + Administrare în bara de sus |
| 24 aug | Câmpurile cerute pe lot (nume, rubrică, reprodus de, oferit de, pedigree scanat, video) și pagina lotului în formatul pipa.be |
| 24 aug | Fișa detaliată de tip pipa (ochi, constituție, aripă) + buton de test „Închide în 1 minut" în Loturi |
| 24 aug | Pedigree imediat sub poze; meniuri strânse (Articole/Concursuri/Informații); „Crescător" → „Vânzător" pe lot |
| 29 aug | Copie de siguranță zilnică a bazei (03:00, 30 de zile) și confirmare obligatorie la `reset-demo.sh` |
| 29 aug | Poze reale de porumbei (CC0) și pedigree-uri demonstrative generate pe loturile demo |
| 29 aug | Navigația din administrare: din 12 pastile pe 5 rânduri → coloană grupată / panou „Secțiuni" |
| 29 aug | Arătarea parolei, resetare prin link (e-mail sau generat din admin) și schimbarea parolei din cont |
| 10 sep | Paletă nouă (alb / bleu cer / auriu / bleumarin), zona de licitație refăcută, preț de rezervă, nickname-uri, porumbei similari, bară fixă pe telefon |
| 10 sep | Bară de progres la încărcare; reparat: suma minimă nu se actualiza pe al doilea ecran |
| 29 aug | Editarea loturilor de către crescător; clipuri până la 5 min (300 MB, scrise direct pe disc); an+sex în antetul lotului; mărirea pozelor |
| 11 sep | Pagina principală după macheta clientului, banda concursului, newsletter GDPR, căutare fără diacritice, transportatori și agenți ca listă de carduri |
| 15 sep | Lei cu € alături (curs BNR + manual), fără an, semne de sex, porumbel indisponibil, acord la înregistrare, Brevo gratuit; porumbeii de test mutați în „Licitație de test"; faza 2: plata în afara site-ului, Vânzări și plăți, deconturi cu Excel |
| 22 sep | Istoric tranzacții cu export Excel, comenzi magazin în administrare, ascundere/ștergere/retragere porumbei (inclusiv preț fix), arhivare licitații, ștergeri de conținut și date personale, crescător ascuns, blocare utilizator, e-mailuri eșuate cu retrimitere, paginare în listele de administrare |
| 22 sep | Articolele sus pe prima pagină, concursuri active în carusel, subcategorii la linkurile de concursuri, povestea crescătorului cu „Citește mai mult" + articolele lui, istoricul ofertelor în dreapta; șterși 5 porumbei demo (nu mai există preț fix în bază) |
| 16 sep | Meniu de sus scurt (fără submeniuri, fără Informații/Transport/Despre/Contact), articole în casete mici pe rânduri, carduri „Vreau să organizez o licitație" și „Urmărește-ne" pe prima pagină, adresa și programul în subsol |
| 16 sep | Site în 13 limbi (listă de alegere, arabă în oglindă, e-mailuri în limba contului); pe prima pagină toți crescătorii cu licitații active |
| 23 sep | Istoricul ofertelor se actualizează live (venea doar la randare — creșterile următoare nu apăreau); o singură legătură live pe pagină, împărțită de panou și istoric; numele ofertantului mascat într-un singur loc; pozele porumbeilor intră întregi în cadru; teste intensive: istoric live pe mai multe ecrane, trei licitatori pe același porumbel, vânzarea până la decont |
| 23 sep | Proba pe două ecrane (telefon + calculator, două conturi) **verificat pe serverul viu**, pe o licitație de test retrasă și ascunsă după; o cerere fără corp JSON răspunde `INVALID_JSON` 400, nu „INTERNAL” 500 (toate rutele, prin `handleApiError`) |
| 23 sep | Anunțuri pe Telegram și e-mail pentru administrator: cerere de cont, mesaj de contact, porumbel de aprobat, cerere de licitație, comandă în magazin. Destinatarii se leagă singuri dintr-un link cu cod (Administrare → Anunțuri), fiecare cu bifele lui; token-ul botului se pune cu `scripts/set-telegram.sh` |
| 23 sep | Pagina de Ajutor cu întrebări pe grupe, scrise din administrare (10 întrebări de pornire), plus „Propune un articol”: crescătorul aprobat trimite, adminul publică sau respinge cu motiv, iar autorul e anunțat. Texte în toate cele 13 limbi |
| 24 sep | Caseta de stare a e-mailului sus în Administrare → E-mailuri (furnizor, expeditor, câte au plecat, buton de probă) și `set-smtp.sh` cu variante: Gmail pentru probe, Brevo, altul. Reparat: la cererea de cont, parola pusă de gestionarul de parole nu era luată în seamă, iar mesajul trimitea la „câmpuri roșii” pe care nu le marca nimeni |
| 24 sep | Set complet de teste pe roluri: harta de acces (toate paginile × anonim / cumpărător / admin), toate cele 57 de rute de administrare chemate direct de un neautorizat, butoanele din administrare (mesaje, cereri, comenzi magazin cu întoarcerea stocului, pagini de conținut, jurnal) și ale clientului (coș, comandă, favorite, notificări). Reparat: comanda din magazin scria „Livrată” în administrare și „Predată” la client |
| 24 sep | Istoricul ofertelor devine jurnal de fapte: cel depasit instant apare cu suma lui (plafonul batut se vede), raspunsul platformei pentru lider e un rand nou marcat „automat”, si niciun rand scris nu se mai modifica. Gasit de Daniel pe site: doua randuri cu 850 lei. „N oferte” numara doar ofertele oamenilor. Transportul din magazin a devenit setare |
| 24 sep | Cele patru lipsuri semnalate, rezolvate: transportul din magazin e setare, titlul și deviza de pe prima pagină și pagina „Cum funcționează” se scriu din Administrare → Pagini, iar **newsletterul se trimite din site** — în reprize (20 la fiecare rundă de sweeper), fiecare abonat în limba lui, cu link de dezabonare, cu progres vizibil |
| 14 sep | Faza 1 a licitațiilor pe loturi: crescător → licitație → loturi cu „Start lot", prelungire 10/10 înghețată, comision pe licitație, conturi aprobate de admin, pagina publică a licitației, avizul de 30 de minute, trimitere SMTP |
| 24 sep | Numele platformei vine dintr-un singur loc: Setări → „Numele site-ului” (era scris de mână în opt locuri, iar e-mailurile plecau cu numele vechi). Adresa de contact mutată de pe domeniul vechi pe Gmail. Pe card scrie „1 ofertă”, nu „o ofertă” — se citea ca „0 oferte”. Textele de pagină editabile din admin (prima pagină, „Cum funcționează”) **puse pe hold**: clientul le vrea traduse în fiecare limbă, nu doar română/engleză |
| 24 sep | Reparat: două oferte scrise în același moment (oferta omului și răspunsul automat) primesc aceeași oră în baza de date, deci o pagină deschisă de la zero le putea arăta în ordine inversă. Ofertele au acum un număr de ordine, folosit peste tot |
| 25 sep | **E-mailurile spun suma scrisă pentru om**, nu parametrul din baza de date: clientul primea „priceCents: 170000" în loc de „1.700 lei", iar linkul nu era apăsabil. Textul vine acum din același șablon tradus ca la clopoțelul din cont, în limba contului și în moneda licitației, cu adresa întreagă a paginii (`lib/notif-text.ts`) |
| 25 sep | **Conturi de crescător**: administratorul îi face cont din fișă („Fă-i cont" → link de parolă pe e-mail, 7 zile), iar crescătorul își vede singur licitațiile, vânzările și decontul și își scrie fișa (poză, localitate, poveste, rezultate) și aliasul. Cumpărătorul i se arată cu aliasul până la plată și cu numele și localitatea după; telefonul și adresa rămân la administrator |
| 25 sep | Crescătorul primește **un rezumat pe lot** la închidere (vândut / nevândut, total, comision, cât îi revine, lista cu aliasul cumpărătorului) și **confirmarea decontului** când o face administratorul; bifa din Fișa mea le oprește. Deliberat: nu un e-mail pe porumbel — într-un lot sunt până la 20 și se închid în câteva minute |
| 25 sep | E-mailul de depășire spune la care porumbel: subiectul „Ai fost depășit la BIBI — Lotul 1.04”, iar în text numele și seria, lotul și licitația crescătorului, prețul curent, până la cât licitase el, cât îi trebuie ca să reia conducerea, ora închiderii și linkul direct la porumbel (cererea clientului) |
| 27 sep | Găsit de client: „am licitat acum și îmi arată 19:55”. Orele se scriau în fusul mașinii care randa pagina, iar serverul e cu o oră în urma României. Acum **ora României peste tot**, dintr-un singur loc (`lib/platform-time.ts`, 35 de locuri), plus `TZ=Europe/Bucharest` pe serviciu |
| 27 sep | Tot de la client: cardul unui porumbel prelungit arăta „—” la „Se închide în”, de parcă s-ar fi încheiat. Cardurile din liste n-au legătură live, deci nu vedeau prelungirea. Acum scrie „se închide acum” și cardul își cere singur datele noi (cel mult o dată la 15 secunde pe pagină) |
| 27 sep | Găsit de client pe clip („fug cifrele la oferta ta maximă și dă mesaje aiurea”): cine conduce licitația se bate cu **plafonul propriu**, nu cu prețul afișat, dar răspunsul de după fiecare ofertă întorcea minimul public — câmpul cobora la „preț + un pas”, următoarea apăsare primea „Minimul este 1.750 lei” și sărea acolo. Acum suma propusă e mereu una care se acceptă, se vede „Plafonul tău”, iar mesajele vechi dispar când se schimbă suma sau prețul |
| 13 oct | Cererile clientului de pe WhatsApp: pagina „Licitații" arată **doar licitațiile crescătorilor** (fără porumbei; porumbeii apar la căutare), pagina unei licitații e **după macheta lui** (cap de pagină cu fundal din Setări, cifre, cronometru pe casete, „Despre crescător" scurt cu buton auriu, „Rezultate importante" pe coloane, loturi cu insignă aurie), pagina porumbelului a scăpat de „Porumbei asemănători" și are „Vândut de", iar un lot pornit greșit se poate îndrepta (mutarea finalului) sau șterge, cât n-a licitat nimeni |
| 13 oct | Tot de la client, din licitația lui de probă: legătura live **se reface singură** la revenirea în pagină sau a internetului (pe telefon cădea și rămânea prețul vechi), iar cine își ridică propriul plafon citește acum ce s-a întâmplat, nu „ești lider cu" o sumă mai mică. Lămurirea despre licitarea automată a ieșit de sub butonul pliant, sub câmpul de ofertă |
| 13 oct | Publicarea nu mai ține site-ul picat un minut și jumătate: fluxurile live se închid la oprire, ceasul sweeperului e `unref`, iar serviciul are `TimeoutStopSec=10s`. Repornirea durează acum ~10 secunde |
| 13 oct | „Vândut de” apărea pe fișa porumbelului ca `pigeon.soldBy`: cheia stătea în grupul „auction”, iar pagina citește din „pigeon”. Mutată în grupul bun, în toate cele 13 limbi |
| 21 oct | Pagina unei licitații (lotul întreg) se actualizează singură: fir live pe licitație (`api/sales/[slug]/stream` + `SaleLive`), deci prețurile, prelungirile și închiderile se văd fără reîncărcare — reclamat de client în licitația din 21 octombrie. Seed-ul de test șterge acum și crescătorii, licitațiile și loturile: baza de test ajunsese la 778 de crescători și încetinea testele |
| 22 oct | O licitație care n-a început e doar un afiș: crescătorul și perioada („Urmează: 1 – 10 ianuarie 2027”), fără porumbei — nici în pagină, nici în căutare, nici la link direct (404 până la start; adminul și crescătorul îl văd). Cerut de client pentru licitațiile pe care le pregătește din timp |
| 23 oct | Comparație cu voiajor.net și patru lucruri luate de acolo: ora de start scrisă apăsat pe pagina licitației viitoare, cardul cu perioada întreagă și fără numărul de porumbei, „Licitații viitoare” și „Ultimele oferte” pe prima pagină |
| 23 oct | Banda de concurs pleacă singură de pe prima pagină după „Se încheie la”, iar stările concursurilor se întrețin din sweeper — nu mai umblă nimeni pe la fiecare concurs. Anunțul dinainte de start rămâne, pagina concursului rămâne publicată (regulament, rezultate). Regulă nouă în ghid, cerută de Daniel: repar sau adaug, nu refac ce merge; interferențele cu alte pagini se verifică |
| 25 oct | Limita de licitare a conturilor noi se poate ridica și pentru un singur cumpărător, din Administrare → Utilizatori (câmpul exista în bază de la început, dar n-avea buton), iar 0 înseamnă acum „fără limită” în loc de „nimeni nu poate licita” |
| 25 oct | Sumele din Setări se scriu în lei/euro, nu în bani (taxă administrativă, preț minim, transport magazin, limita conturilor noi, pragul garanției) — cerut de Daniel dintr-o poză a ecranului; în bază rămân tot în bani |
| 25 oct | Cererile de aspect ale clientului: titlul de pe prima pagină = numele site-ului, deviza „Campionii zboară aici!”, butoanele egale, banda cu insigne albastru deschis cu insignele pe carton alb; articolele și licitațiile — carduri mari, două pe rând, rând cât ecranul (la articole) și ~72% din ecran (la licitații); poza crescătorului mai mare; buton „Distribuie” (WhatsApp, Facebook, copiere link) pe pagina unei licitații |
| 26 oct | Pozele se micșorează singure la încărcare și pe server (sharp: 2560 px, JPEG pentru fotografii, rotire după EXIF), nu doar în browser — fundalul de 2,3 MB al clientului trecea pe lângă pragurile din browser. Plafonul unei poze a urcat la 15 MB, cât o poză de telefon. Plus: cele două cartonașe de la baza primei pagini sunt egale, iar întunecarea pozei de pe prima pagină e reglabilă din Setări (clientul: poza lui „este mai închisă decât poza originală” — voalul o întuneca cu 24% pe telefon și 55% în stânga pe calculator). Cardurile de articol s-au întors la mărimea mică, ca pe voiajor.net: cu poze de proporții diferite, cardurile mari arătau urât |
| 18 nov | Macheta pe ecran lat, după clientul care zicea că „pe telefon și tabletă se prezintă ok, dar pe calculator parcă totul este mai întins”: pe calculator blocurile se lățesc de cinci ori, dar nu se și înalță. Capul primei pagini are acum 70% din înălțimea ecranului (cadru 2,5 lat pe înalt = aproape forma fotografiei, nu se mai taie un sfert din ea), capul paginii de licitație stă pe două coloane cu bandă de minimum 352 px (era o fâșie de 280 px cu tot scrisul îngrămădit în stânga), iar cardurile mari nu mai cresc în înălțime pe calculator (548×777 → 548×598). Pe telefon și tabletă: nimic schimbat |
| 25 nov | Clientul, de pe calculator: „articolele nu se văd bine, pozele pot fi mai mici… să se vadă la fel de frumos ca pe tabletă”. Nu era gust, era o ramă stricată: cardul de articol e `flex flex-col`, iar acolo Chrome nu rezolvă `h-full` pe poză — o desena la mărimea ei adevărată (921×2048) și pătratul de 234 px creștea la 520, cu rândul ragged și cardul de 703 px. Firefox o rezolva, de-aia pe un ecran arăta bine și pe altul nu. Poza stă acum așezată peste ramă: pătrate de 234, carduri de 449. Plus, cerut de Daniel: poza crescătorului de pe pagina licitației trece de la 176 la 224 px pe calculator, fără ca banda să crească |
| 25 nov | Scrisul cu butoane în textele lungi, cerut de client: îngroșat, înclinat, liste, linkuri, subtitluri și patru culori (albastru, portocaliu, verde, roșu — clientul le vrea pentru masculi și femele), plus „Vezi cum arată”, care randează cu exact aceeași componentă ca pagina publică. Merge în articole, povestea crescătorului, descrierea licitației, regulamentul concursului, paginile de informații și în propunerile de articol. Nimic nu se colorează automat: alege omul. Textul rămâne text — nu se produce HTML nicăieri, deci nu se poate strecura cod prin administrare; linkurile `javascript:` se afișează ca text. Tot acum: poza crescătorului de pe pagina licitației trece la 320 px pe calculator (cât banda), iar casetele cu cifre scad de la 336 la 240 |
| 26 nov | Clientul: „la crescători dau Editează și nu se întâmplă nimic”. Butonul mergea, dar formularul stătea la 1688 px sub tabel, iar pagina se redeschidea sus: tabelul arăta la fel. Linkurile de editare și de „+ nou” duc acum la ancora formularului (`#editor` + `scroll-mt-24`), în toate paginile cu `RecordEditor` — crescători, licitații, concursuri, produse, agenți, link-uri, ajutor, conținut — plus articolele. Tot acum, o întrebare lămurită fără cod: povestea lui Burcă e scrisă în două casete (Licitații → Descriere, sus; Crescători → Povestea, jos), iar roșul era pus doar în a doua — de aceea apărea colorat numai jos; numele de pe bandă rămâne fără culori, că pleacă și în carduri, căutare și e-mailuri |
| 12 dec | Aspect, etapa 1 (scheletul), după lista de doleanțe a clientului: paleta trece pe bleu deschis + auriu (`globals.css`, un singur loc — restul site-ului se repictează singur), bara de sus devine bleu cu scris bleumarin (era bleumarin închis), antetul alb cu căutarea conturată bleu, meniul capătă pictograme și arată pagina pe care ești (auriu la Licitații, crem la restul), subsolul devine luminos (**commit separat**, ca să-l putem da înapoi singur), iar pe prima pagină butonul auriu, casetele de servicii cu pictograme aurii și cartonașul „Vreau să organizez o licitație” trec de la bleumarin închis la bleu. Administrarea intră și ea în temă. Nimic nu s-a mutat din loc și nicio poză sau siglă nu s-a schimbat: doar culorile. Eticheta `aspect-inainte` marchează forma dinainte |
| 12 dec | Aspect, etapa 2: paginile de listă (Licitații, Preț fix, Crescători, Produse) capătă același cap de pagină luminos — bandă bleu, titlu bleumarin cu accent auriu, textul de sub titlu și un semn desenat în dreapta (`PageHeader`). Filele Live / În curând / Închise s-au mărit, au pictograme, iar cea aleasă e bleumarin cu contur auriu; căutarea stă în aceeași bandă, cu lupă și contur bleu. Pastilele de categorii de la Produse, la fel. Cardurile au contur bleu, iar eticheta „în curând” a trecut de la albastru la auriu (roșul rămâne doar pe „live”). Pagina fără rezultate nu mai arată o liniuță: porumbel desenat + „Momentan nu există licitații în această categorie.” și „Revino în curând pentru noutăți!”, în 13 limbi |
| 12 dec | Aspect, etapa 3: **pagina porumbelului**, după macheta clientului. Sub meniu vine o bandă bleumarin de navigare (acasă › Licitații › licitația › lotul și numele), cu data închiderii în dreapta. Sub ea, o banderolă bleu cu lotul pe pastilă aurie, numele mare, originea, seria și sexul, iar la capăt insigna stării: **LICITAȚIE ÎNCHEIATĂ** / **LICITAȚIE LIVE** / **ÎN CURÂND**. Conținutul s-a rearanjat pe **trei coloane**: poza cu filele Foto/Pedigree | fișa „Despre porumbel” (rânduri alternate) și „Rezultate sportive” (bifă verde, locul pe auriu) | prețul, ofertele și vânzătorul. La licitațiile încheiate prețul scrie „Preț final / adjudecat” și stă pe auriu, cu câștigătorul în chenar auriu cu trofeu. Istoricul arată acum **cinci** oferte (erau trei), restul la buton. Jos, o bandă cu ce oferă platforma — doar ce e adevărat despre lotul acela. Pe telefon totul se așază în ordinea cerută de client: poză, fișă, preț, oferte, vânzător, palmares, poveste. Opt texte noi, în 13 limbi. Două teste vechi rescrise: seria stă acum lângă nume, nu deasupra, iar sexul apare și în fișă (le cerea macheta) |
| 12 dec | Aspect, etapa 4: **magazinul**. Pagina Produse are acum pastile de categorii cu numărul real de produse din bază, categoria aleasă pe auriu, iar sub ele o bară cu „Sortează după” (recomandate, preț crescător/descrescător, cele mai noi, denumire), „Disponibilitate” (toate / în stoc / stoc epuizat) și comutatorul **Grilă / Listă** — toate stau în adresa paginii, deci linkul se poate trimite mai departe. Cardurile s-au refăcut: poza întreagă, nedeformată (`object-contain`), etichetă albastră de categorie, preț auriu cu echivalentul în lei/€, stocul cu bulină (verde în stoc, auriu sub 4 bucăți, gri epuizat), selector de cantitate cu − și + și butonul auriu „Adaugă în coș” cu pictogramă; la produsele epuizate butonul e stins. Pagina unui produs a trecut pe macheta clientului: bandă bleumarin de navigare, banderolă cu categoria și denumirea, apoi trei zone — poza (se mărește la clic) | „Despre produs” cu fișa | prețul, stocul și cumpărarea — plus **Produse similare** (patru din aceeași categorie) și banda de beneficii. Coșul a intrat în temă: carduri bleu, ± la cantitate, totalul pe auriu; pe telefon numele produsului are rândul lui. 26 de texte noi, în 13 limbi. Nimic din logica magazinului nu s-a schimbat: prețurile, stocurile, comenzile și administrarea produselor au rămas cum erau |
| 12 dec | Aspect, etapa 5: **administrarea**. Toate cele 30 de pagini din Administrare au acum același cap de pagină — bandă luminoasă, titlu bleumarin, accent auriu, butonul „+ nou” în dreapta, în bandă (`AdminHeader`); înainte fiecare pagină își scria titlul cum nimerea, cu mărimi și margini diferite. Butoanele principale au trecut pe auriu (erau bleumarin care devenea auriu la trecerea mausului — exact invers față de restul site-ului), contururile cardurilor și tabelelor pe bleu deschis, scrisul secundar pe culoarea temei, iar rândurile tabelelor alternează, ca să nu se piardă ochiul pe un rând cu zece coloane. Nimic din ce face administrarea nu s-a schimbat: doar hainele |
| 12 dec | Aspect, etapa 6: **paginile de cont**. Contul cumpărătorului și contul crescătorului au primit banda luminoasă de pe paginile publice, cu semn desenat în dreapta, iar filele („Profil”, „Ofertele mele”, „Favorite”…) stau acum în bandă, cu fila curentă pe auriu. Paginile goale nu mai sunt un rând de scris mărunt și gri: casetă cu siluetă de porumbel și textul scris mare, ca la Licitații și Preț fix. Contururile și scrisul secundar au trecut pe culorile temei. Nimic funcțional n-a fost atins |
| 14 dec | Aspect, etapa 7: **paginile de informații și de intrare în cont**. Ajutor, Despre noi, Contact, Cum funcționează, Regulament / Termeni / Confidențialitate, Transport și agenți, Concursuri, Articole și „Propune un articol” au primit aceeași bandă luminoasă ca restul site-ului, cu semn desenat în dreapta; la paginile legale rândul „Ultima actualizare” intră în bandă, sub titlu, iar butonul „Propune un articol” stă pe rândul de jos al benzii. Autentificare, Cont nou, „Ai uitat parola” și resetarea parolei au rămas fără bandă (ar fi fost prea grea peste un formular îngust): titlul are accentul auriu sub el, casetele contur bleu deschis, iar butonul de intrare e auriu. Nimic funcțional n-a fost atins |
