# 🎄 Kampen mod AI – julespillet

Et julespil i 3 runder til én fælles skærm (TV/projektor). Holdene kæmper mod hinanden og mod den selvglade AI **NISSE-9000**.
Ren HTML/CSS/JS uden backend og uden afhængigheder. Musikken er syntetiseret i browseren af gamle, ophavsretsfrie julemelodier.

| Runde | Indhold | Point |
|---|---|---|
| 1. Rigtigt eller opdigtet | 10 udsagn om jul. Nogle er sande, nogle er "hallucineret" | 1 pr. rigtigt svar, +1 bonus hvis holdet kan forklare, hvad der er opdigtet |
| 2. Jobs AI ikke tager | Fysiske præcisionsopgaver (målebånd, mandler, skænk, snor, indre ur) | Placering på afvigelse (4/3/2/1 ved 4 hold), +1 inden for margenen |
| 3. Wiki-speedrun | Fra en kedelig Wikipedia-side til en julet, kun via links. 3 forsøg | Kun holdets bedste tid tæller, placering 4/3/2/1 (færrest klik ved lige tid) |

## Kør lokalt

Åbn `index.html` direkte i browseren, eller start en lille server:

```bash
python3 -m http.server 8000
# åbn http://localhost:8000
```

## Ret indholdet

**Alt indhold ligger i [`js/content.js`](js/content.js)**: holdnavne, udsagn med forklaringer, opgaver med mål og margen, wiki-par og AI-replikker. Tilføj eller fjern elementer i listerne, så tilpasser spillet sig selv (antal trin, point osv.).

- `round1.statements`: `{ text, answer: true/false, explanation }`
- `round2.tasks`: `{ icon, title, instruction, target, unit, margin, decimals }`
- `round3.pairs`: `{ from, to }` (titler på dansk Wikipedia)
- `round1.secondsPerStatement`: nedtælling pr. udsagn

Holdnavne og antal hold (2–6) kan også ændres direkte på startskærmen.

## Styring under spillet

| Tast | Funktion |
|---|---|
| `→` / `PgDn` | Næste skærm (virker også med en præsentations-klikker) |
| `←` / `PgUp` | Forrige skærm |
| `Mellemrum` / `Enter` | Afslør svar/placeringer · start/stop stopur (runde 3) · spring AI-tekst over |
| `S` | Vis/skjul stillingen som overlay |
| `Q` | Quizmaster-panel |
| `M` | Lyd til/fra |
| `F` | Fuldskærm |

**Indtastning** sker direkte på skærmen:
- **Runde 1:** efter afsløring klikkes "✓ Rigtigt svar" og evt. "★ Bonus" for hvert hold.
- **Runde 2:** skriv hvert holds resultat (komma eller punktum). Placeringer og point vises først, når du trykker "Afslør".
- **Runde 3:** start stopuret med mellemrum. Tryk "🏁 I mål" ud for et hold for at gemme tiden, og skriv antal klik. Tider kan også tastes manuelt (`1:23,4` eller `83`). Uret stopper selv, når alle hold er i mål. Resultatskærmen efter forsøg 3 viser bedste tid pr. hold og uddeler point.

**Quizmaster-panelet (`Q`)** giver hop direkte til ethvert trin, "fortryd afsløring", manuel pointjustering (±1), lyd og volumen, eksport/import af spillet som JSON, testdata til prøvekørsel og nulstilling.

Alt gemmes automatisk i browserens `localStorage`, så en genindlæsning af siden ikke sletter point. Point udregnes altid fra de rå indtastninger, så rettelser slår igennem med det samme.

## Tips til aftenen

- Lav en prøvekørsel på TV'et i forvejen: `Q` → "🧪 Testdata" og klik dig igennem. Tryk derefter "🗑 Nulstil hele spillet".
- Browsere starter først lyd efter et klik eller tastetryk. Tryk "Start kampen", så kører musikken.
- Til test: `?demo=1` fylder testdata, og `?step=N` hopper til trin N.

## Udgiv på GitHub Pages

Se [DEPLOY.md](DEPLOY.md).
