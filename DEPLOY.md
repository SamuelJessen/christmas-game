# Udgiv spillet på GitHub Pages

Spillet er rene statiske filer, så GitHub Pages kan hoste det gratis. Repoet er allerede initialiseret lokalt med en første commit på `main`.

## 1. Log ind med din personlige GitHub-konto

Tjek, hvilken konto `gh` bruger:

```bash
gh auth status
```

Er det ikke din personlige konto, så log ind med den (du kan have flere konti):

```bash
gh auth login            # vælg GitHub.com → HTTPS → login i browser
gh auth switch           # skift mellem konti, hvis du har flere
```

> Uden `gh` CLI: opret repoet på https://github.com/new (offentligt, **uden** README/.gitignore) og gå direkte til trin 2b.

## 2. Opret repo og push

**a) Med `gh` (opretter repo, sætter remote og pusher i én kommando):**

```bash
cd ~/repos/christmas-game
gh repo create christmas-game --public --source=. --remote=origin --push
```

**b) Manuelt (hvis du har oprettet repoet på github.com):**

```bash
cd ~/repos/christmas-game
git remote add origin https://github.com/<DIT-BRUGERNAVN>/christmas-game.git
git push -u origin main
```

## 3. Slå GitHub Pages til

**Via browseren:** repo → **Settings** → **Pages** → under *Build and deployment* vælg
*Source:* **Deploy from a branch**, *Branch:* **main** og mappe **/ (root)** → **Save**.

**Eller via terminalen:**

```bash
gh api -X POST repos/<DIT-BRUGERNAVN>/christmas-game/pages \
  -f "source[branch]=main" -f "source[path]=/"
```

Efter 1–2 minutter ligger spillet på:

```
https://<DIT-BRUGERNAVN>.github.io/christmas-game/
```

(Status kan ses under fanen **Actions** eller i **Settings → Pages**.)

> GitHub Pages kræver et **offentligt** repo på gratis-kontoen. Spillet indeholder intet hemmeligt, men svarene står i `js/content.js`. Vil du ikke have, at deltagerne kan snyde, så del først linket efter spillet 😉

## 4. Opdatér senere

Ret i filerne (typisk `js/content.js`), og push:

```bash
git add -A
git commit -m "Opdater spørgsmål"
git push
```

Pages opdaterer automatisk efter et minut eller to. Tryk `Cmd/Ctrl + Shift + R` i browseren for at hente den nye version.

## Tjekliste til TV'et

- [ ] Åbn URL'en i Chrome/Edge/Safari på computeren, der er koblet til TV'et
- [ ] Tryk `F` for fuldskærm
- [ ] Test lyden: `Q` → "🔔 Test" og justér volumen
- [ ] Prøvekør med `Q` → "🧪 Testdata", og nulstil bagefter med "🗑 Nulstil hele spillet"
- [ ] Skriv holdnavnene på startskærmen
- [ ] Ved stort skærm-zoom: brug `Cmd/Ctrl + -` / `+` for at tilpasse
