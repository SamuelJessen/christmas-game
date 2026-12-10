/*
 * Spiltilstand. Alt gemmes i localStorage ved hver ændring,
 * så en genindlæsning af siden ikke sletter point.
 */
window.State = (() => {
  const KEY = 'kampen-mod-ai-v1';

  const defaults = () => ({
    step: 0,
    teams: window.CONTENT.teams.map((t) => ({ name: t.name })),
    r1: {}, // r1[udsagn][hold] = { c: rigtigt svar, b: bonus }
    r2: {}, // r2[opgave][hold] = indtastet resultat (tekst)
    r3: {}, // r3[forsøg][hold] = { time: 'm:ss,t', clicks: 'n' }
    sw: {}, // stopure i runde 3: sw[forsøg] = { start: ms|null, acc: ms }
    adjust: {}, // manuel justering: adjust[hold] = +/- point
    revealed: {}, // revealed[trinnøgle] = true
    muted: false,
    volume: 0.6,
  });

  return {
    data: null,
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        this.data = Object.assign(defaults(), raw ? JSON.parse(raw) : {});
      } catch (e) {
        console.warn('Kunne ikke indlæse gemt spil', e);
        this.data = defaults();
      }
    },
    save() {
      try {
        localStorage.setItem(KEY, JSON.stringify(this.data));
      } catch (e) {
        console.warn('Kunne ikke gemme spillet', e);
      }
    },
    reset() {
      const keep = { muted: this.data.muted, volume: this.data.volume };
      this.data = Object.assign(defaults(), keep);
      this.save();
    },
    replace(obj) {
      this.data = Object.assign(defaults(), obj);
      this.save();
    },
  };
})();
