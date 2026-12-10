# 🎄 Kampen mod AI – julespillet

Et julespil i 3 runder til én fælles skærm (TV/projektor). Holdene kæmper mod hinanden og mod den selvglade AI **NISSE-9000**.
Ren HTML/CSS/JS uden backend og uden afhængigheder. Musikken er syntetiseret i browseren af gamle, ophavsretsfrie julemelodier.

---

## 1. Start spillet lokalt

Du skal kun bruge Python 3, som er forudinstalleret på macOS.

```bash
# 1. Gå til projektmappen
cd ~/repos/christmas-game

# 2. Start en lokal webserver på port 8000
python3 -m http.server 8000
```

Åbn derefter **http://localhost:8000** i browseren. På macOS kan du også åbne den fra en ny terminalfane:

```bash
open http://localhost:8000
```

Stop serveren igen med **`Ctrl + C`** i terminalen, hvor den kører.

> **Port optaget?** Brug en anden port, fx `python3 -m http.server 8080`, og åbn `http://localhost:8080`.
>
> **Uden server:** du kan også bare dobbeltklikke på `index.html`. Spillet virker, men point gemmes så separat fra serverudgaven.

Har du rettet i filerne (fx `js/content.js`), så genindlæs siden i browseren. Serveren skal ikke genstartes.

---

## 2. Læg spillet på GitHub Pages

### a) Log ind med din personlige GitHub-konto

```bash
gh auth status     # viser hvilken konto der er aktiv
gh auth login      # log ind (vælg GitHub.com → HTTPS → login i browser)
gh auth switch     # skift konto, hvis du har flere
```

Har du ikke GitHub CLI: `brew install gh`. Eller brug fremgangsmåden "Uden gh" nedenfor.

### b) Opret repoet og push

Repoet er allerede initialiseret lokalt med commits på `main`. Én kommando opretter repoet på GitHub og pusher:

```bash
cd ~/repos/christmas-game
gh repo create christmas-game --public --source=. --remote=origin --push
```

**Uden gh:** opret et tomt, offentligt repo på https://github.com/new (uden README/.gitignore), og kør:

```bash
cd ~/repos/christmas-game
git remote add origin https://github.com/<DIT-BRUGERNAVN>/christmas-game.git
git push -u origin main
```

### c) Slå Pages til

Fra terminalen:

```bash
gh api -X POST repos/<DIT-BRUGERNAVN>/christmas-game/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

…eller i browseren: repo → **Settings** → **Pages** → *Source:* **Deploy from a branch** → *Branch:* **main** / **(root)** → **Save**.

Efter 1–2 minutter ligger spillet på:

```
https://<DIT-BRUGERNAVN>.github.io/christmas-game/
```

Status kan ses under **Actions** eller **Settings → Pages**.

> GitHub Pages kræver et **offentligt** repo på gratis-kontoen, og svarene står i `js/content.js`. Del derfor først linket med deltagerne efter spillet 😉

### d) Opdatér senere

```bash
git add -A
git commit -m "Opdater spørgsmål"
git push
```

Pages opdaterer selv efter et minut eller to. Tryk `Cmd + Shift + R` i browseren for at hente den nye version.

---

## 3. Spillet

| Runde | Indhold | Point |
|---|---|---|
| 1. Rigtigt eller opdigtet | 10 udsagn om jul. Nogle er sande, nogle er "hallucineret" | 1 pr. rigtigt svar, +1 bonus hvis holdet kan forklare, hvad der er opdigtet |
| 2. Jobs AI ikke tager | Præcisionsopgaver (målebånd, mandler, skænk, snor, indre ur) | Placering på afvigelse (4/3/2/1 ved 4 hold), +1 inden for margenen |
| 3. Wiki-speedrun | Fra en kedelig Wikipedia-side til en julet, kun via links. 3 forsøg | Kun bedste tid tæller, placering 4/3/2/1 (færrest klik ved lige tid) |

### Styring

| Tast | Funktion |
|---|---|
| `→` / `PgDn` | Næste skærm (virker også med en præsentations-klikker) |
| `←` / `PgUp` | Forrige skærm |
| `Mellemrum` / `Enter` | Afslør · start/stop stopur (runde 3) · spring AI-tekst over |
| `S` | Vis/skjul stillingen |
| `Q` | Quizmaster-panel (hop til trin, ±1 point, fortryd afsløring, lyd, eksport/import, testdata, nulstil) |
| `M` | Lyd til/fra |
| `F` | Fuldskærm |

Indtastning sker direkte på skærmen:
- **Runde 1:** efter afsløring klikkes "✓ Rigtigt svar" og evt. "★ Bonus" pr. hold.
- **Runde 2:** skriv hvert holds resultat. Placeringer vises først ved "Afslør".
- **Runde 3:** start uret med mellemrum, og tryk "🏁 I mål" pr. hold. Skriv antal klik. Tider kan også tastes manuelt (`1:23,4`).

Alt gemmes automatisk i browseren, så en genindlæsning ikke sletter point.

### Ret indholdet

Alt indhold ligger i **[`js/content.js`](js/content.js)**: holdnavne, udsagn, opgaver, wiki-par og AI-replikker. Tilføj eller fjern elementer, så tilpasser spillet sig selv. Holdnavne og antal hold (2–6) kan også ændres på startskærmen.

### Tjekliste til TV'et

- [ ] Åbn siden og tryk `F` for fuldskærm
- [ ] Test lyden: `Q` → "🔔 Test" og justér volumen (lyd starter først efter et klik)
- [ ] Prøvekør med `Q` → "🧪 Testdata", og nulstil bagefter med "🗑 Nulstil hele spillet"
- [ ] Skriv holdnavnene på startskærmen
