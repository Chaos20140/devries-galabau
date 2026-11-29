/* Fußzeile — übernommen aus dem Design-Projekt (garden-footer.js).
   Baut zwei gezeichnete Bäume, rankende Triebe, Blüten und Schmetterlinge
   als SVG und animiert sie scrollabhängig.
   Angepasst gegenüber der Design-Fassung:
   · Links auf die Dateinamen dieses Projekts statt auf *.dc.html
   · Logo lokal statt von der alten WordPress-Installation
   · Datenschutz ergänzt (in Deutschland Pflichtangabe)
   · prefers-reduced-motion: die Dauerbewegung steht still, die Szene bleibt */
(function () {
  const REDUCE = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  class GardenFooter extends HTMLElement {
    connectedCallback() {
      if (!this.__built) {
        this.__built = true;
        this.build();
        this.beobachteBreite();
      }
      this.start();
    }

    /* Anzahl der Blumen und der Baeume haengt an der Breite. Sie wird beim
       Aufbau EINMAL gemessen — ohne das hier bliebe es nach einem
       Groessenwechsel bei der alten Zahl, und wer das Fenster aufzieht,
       saehe die Szene des kleinen Schirms.
       Zwei Gruende fuer den Nachschlag ausserdem:
       · Beim Aufbau ist die Fusszeile mitunter noch nicht vermessen; die
         Breite faellt dann auf einen Notwert zurueck. Der erste Aufruf nach
         dem Layout berichtigt das von selbst.
       · Neu aufgebaut wird nur bei einem SPUERBAREN Unterschied (60 px),
         sonst laeuft der Aufbau bei jedem Pixel der Groessenaenderung. */
    beobachteBreite() {
      var self = this;
      var letzte = 0, uhr = null;
      var messen = function () {
        var b = self.R && self.R.querySelector('[data-band]');
        return b ? Math.round(b.getBoundingClientRect().width) : 0;
      };
      var pruefen = function () {
        var jetzt = messen();
        if (!jetzt || Math.abs(jetzt - letzte) < 60) return;
        letzte = jetzt;
        self.setupVines();
      };
      requestAnimationFrame(function () { letzte = messen(); pruefen(); });
      this.__onResize = function () {
        clearTimeout(uhr);
        uhr = setTimeout(pruefen, 200);
      };
      window.addEventListener('resize', this.__onResize);
    }

    build() {
      const active = this.getAttribute('active') || '';

      /* Texte aus assets/js/rahmen-texte.js, damit der Seiten-Editor sie
         erreicht — im Shadow DOM kommt er nicht an sie heran. Die
         eingebauten Werte bleiben als Rueckfall stehen: fehlt oder bricht
         die Datei, laeuft die Fusszeile unveraendert weiter. */
      const T = (window.RAHMEN_TEXTE && typeof window.RAHMEN_TEXTE === 'object')
        ? window.RAHMEN_TEXTE : {};
      const esc = (x) => String(x).replace(/[&<>"']/g, (c) => (
        { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
      ));
      const wort = (wert, rueckfall) =>
        (typeof wert === 'string' && wert.trim()) ? esc(wert) : rueckfall;
      /* Eine Spalte nur uebernehmen, wenn Titel UND Verweise stimmen —
         eine halbe Liste waere schlimmer als der Rueckfall. */
      const spalte = (nr, titelFest, linksFest) => {
        const sp = Array.isArray(T.fussSpalten) ? T.fussSpalten[nr] : null;
        const ok = sp && typeof sp.titel === 'string' && sp.titel.trim() &&
          Array.isArray(sp.links) && sp.links.length &&
          sp.links.every(l => l && typeof l.datei === 'string' && typeof l.text === 'string');
        if (!ok) return { titel: titelFest, links: linksFest };
        return { titel: esc(sp.titel), links: sp.links.map(l => [esc(l.datei), esc(l.text)]) };
      };
      const linkZeile = (l) =>
        '<a href="' + l[0] + '" style="font-size:15px;color:#26382E;text-decoration:none">' + l[1] + '</a>';
      const SP1 = spalte(0, 'Leistungen', [
        ['gartengestaltung.html', 'Gartengestaltung'],
        ['gartenplanung.html', 'Gartenplanung'],
        ['gartenpflege.html', 'Gartenpflege'],
        ['bepflanzung.html', 'Bepflanzung']
      ]);
      const SP2 = spalte(1, 'Ansichten', [
        ['stellenangebote.html', 'Stellenangebote'],
        ['datenschutz.html', 'Datenschutz'],
        ['referenzen.html', 'Referenzen'],
        ['impressum.html', 'Impressum'],
        ['index.html', 'Rundgang'],
        ['ueber-uns.html', 'Über uns'],
        ['kontakt.html', 'Kontakt']
      ]);
      const ABSATZ = wort(T.fussAbsatz, 'Garten- und Landschaftsbau in Salzhemmendorf. Gestaltung, Planung, Bepflanzung und Pflege — seit 1998 aus einer Hand.');
      const KONTAKT_TITEL = wort(T.fussKontaktTitel, 'Kontakt');
      const ZEITEN = wort(T.fussZeiten, 'Mo–Fr 8:00–16:00');
      const ORT = wort(T.fussOrt, 'Salzhemmendorf, Niedersachsen');
      const RECHTS = wort(T.fussRechts, 'de Vries Galabau · Garten- und Landschaftsbau');
      const GEBIET = wort(T.fussGebiet, 'Salzhemmendorf · Hameln · Hildesheim');
      const R = this.attachShadow({ mode: 'open' });
      this.R = R;
      this.style.cssText = 'position:relative;display:block';
      R.innerHTML =
        '<style>' +
        ':host{display:block;position:relative}' +
        'a{text-decoration:none}' +
        'a:focus-visible{outline:3px solid #1B4332;outline-offset:3px;border-radius:6px}' +
        '@keyframes gfSway{0%,100%{transform:rotate(-1.7deg)}50%{transform:rotate(1.7deg)}}' +
        /* Instagram-Knopf: Symbol in einem runden Badge im Instagram-Farbverlauf,
           damit er auf einen Blick als Instagram erkennbar ist (Wunsch des Betreibers). */
        '.gf-ig{display:inline-flex;align-items:center;gap:10px;padding:6px 18px 6px 6px;border-radius:999px;font-size:14px;font-weight:600;color:#12261A;background:rgba(255,255,255,.82);border:1px solid rgba(255,255,255,.9);box-shadow:0 12px 26px -18px rgba(12,29,20,.45);transition:transform .3s cubic-bezier(.16,1,.3,1),box-shadow .3s ease}' +
        '.gf-ig:hover{transform:translateY(-2px);box-shadow:0 16px 30px -16px rgba(214,36,159,.45)}' +
        '.gf-ig:focus-visible{outline:3px solid #1F5637;outline-offset:3px}' +
        '.gf-ig b{flex:none;display:flex;align-items:center;justify-content:center;width:34px;height:34px;border-radius:50%;color:#fff;background:radial-gradient(circle at 30% 107%,#FDF497 0%,#FDF497 5%,#FD5949 45%,#D6249F 60%,#285AEB 90%)}' +
        '.gf-ig b svg{width:18px;height:18px;display:block}' +
        '.gf-ig s{text-decoration:none;font-weight:500;color:#4A5F52}' +
        '@media (prefers-reduced-motion:reduce){*{animation:none !important}}' +
        '@media (max-width: 900px){.gf-pad{padding-left:clamp(18px,5vw,40px);padding-right:clamp(18px,5vw,40px)}.gf-tree{display:none}}' +
        /* Handy: die gezeichnete Gartenszene traegt hier nicht. Sie kostete
           1216 px Fusszeile — knapp ein Drittel der ganzen Seite — und wirkte
           bei dieser Breite wie Clipart. Bleibt am Desktop, faellt hier weg. */
        /* ⚠ Alle Abstaende stehen im Design als Inline-Style. Der schlaegt
           jede Regel aus dem Stylesheet — ohne !important passiert hier
           nichts. Nachgemessen: 185 px Kopfpolster blieben stehen. */
        '@media (max-width: 760px){' +
          '.gf-pad{padding:40px clamp(16px,5vw,24px) 26px !important}' +
          '[data-meadow],[data-band]{display:none !important}' +
          '.gf-card{border-radius:20px !important;padding:20px 18px !important;box-shadow:0 18px 40px -30px rgba(12,29,20,.35) !important}' +
          '.gf-name{font-size:24px !important}' +
          /* Auf dem Handy sind die Linkspalten Ordner. <details> bringt das
             Auf- und Zuklappen mit, ohne eigenes JavaScript und mit
             Tastaturbedienung. */
          '.gf-fold>summary{display:flex !important;align-items:center;justify-content:space-between;'
            + 'gap:10px;min-height:44px;cursor:pointer;list-style:none;font-size:12px;font-weight:700;'
            + 'letter-spacing:.18em;text-transform:uppercase;color:#46761F;'
            + 'border-bottom:1px solid rgba(16,35,26,.1)}' +
          '.gf-fold>summary::-webkit-details-marker{display:none}' +
          '.gf-fold>summary i{font-style:normal;font-size:10px;transition:transform .3s ease}' +
          '.gf-fold[open]>summary i{transform:rotate(180deg)}' +
          '.gf-sub{display:flex;flex-direction:column;gap:2px;padding:6px 0 10px}' +
          '.gf-sub a{min-height:40px;display:flex;align-items:center}' +
          '.gf-lead{display:none !important}' +
          '.gf-social{margin-top:14px !important}' +
        '}' +
        '.gf-wrap{container-type:inline-size}' +
        '.gf-fold{min-width:0}' +
        '.gf-fold>summary{display:block;font-size:11px;font-weight:600;letter-spacing:.2em;'
          + 'text-transform:uppercase;color:#46761F;margin-bottom:11px;list-style:none}' +
        '.gf-fold>summary::-webkit-details-marker{display:none}' +
        '.gf-fold>summary i{display:none}' +
        '.gf-sub{display:flex;flex-direction:column;gap:11px;min-width:0}' +
        '.gf-fold>summary:focus-visible{outline:3px solid #1B4332;outline-offset:3px}' +
        '.gf-row{display:grid;grid-template-columns:minmax(min-content,2fr) repeat(3,minmax(min-content,.9fr));gap:clamp(14px,1.6vw,36px);align-items:start}' +
        '@container (max-width: 760px){.gf-row{grid-template-columns:repeat(2,minmax(min-content,1fr))}.gf-row>:first-child{grid-column:1/-1}}' +
        '@container (max-width: 430px){.gf-row{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 14px}.gf-row>:first-child{grid-column:1/-1}}' +
        '</style>' +
        '<footer class="gf-pad" style="position:relative;z-index:4;padding:clamp(150px,22vh,270px) clamp(20px,9vw,190px) 96px;background:linear-gradient(180deg,rgba(237,243,232,0) 0%,#EDF3E8 12%,#E6EEE0 100%)">' +
          '<div data-meadow style="position:absolute;left:0;right:0;bottom:-14px;height:230px;pointer-events:none;z-index:2;overflow:visible">' +
            '<svg viewBox="0 0 1600 230" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"></svg>' +
          '</div>' +
          '<div style="position:absolute;left:0;right:0;bottom:-14px;height:104px;pointer-events:none;z-index:6;overflow:visible" data-band>' +
            '<svg viewBox="0 0 1600 104" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible"></svg>' +
          '</div>' +
          /* Die Baeume stehen bewusst an den Fensterraendern, nicht an der
             Inhaltsbreite. Ein Versuch, sie auf breiten Schirmen an die
             Karte heranzuziehen, wurde auf Zuruf wieder zurueckgenommen —
             am Rand sehen sie besser aus. NICHT erneut aendern. */
          '<div class="gf-tree" style="position:absolute;left:0;top:-210px;bottom:-14px;width:clamp(140px,13vw,190px);pointer-events:none;z-index:1;overflow:hidden">' +
            '<svg viewBox="0 0 290 900" preserveAspectRatio="xMinYMax meet" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:hidden"></svg>' +
          '</div>' +
          '<div class="gf-tree" style="position:absolute;right:0;top:-210px;bottom:-14px;width:clamp(140px,13vw,190px);pointer-events:none;z-index:1;overflow:hidden">' +
            '<svg viewBox="0 0 290 900" preserveAspectRatio="xMaxYMax meet" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:hidden"></svg>' +
          '</div>' +
          '<div class="gf-wrap" style="position:relative;z-index:5;max-width:1280px;margin:0 auto">' +
            '<div class="gf-card" style="position:relative;overflow:hidden;border-radius:clamp(24px,3vw,36px);padding:clamp(26px,3.4vw,48px);background:linear-gradient(155deg,rgba(255,255,255,.72),rgba(255,255,255,.42));backdrop-filter:blur(26px) saturate(1.7);border:1px solid rgba(255,255,255,.72);box-shadow:0 30px 60px -34px rgba(12,29,20,.4), inset 0 1px 0 rgba(255,255,255,.92), inset 0 -1px 0 rgba(255,255,255,.35)">' +
            '<div class="gf-row">' +
            '<div style="min-width:0">' +
            '<div style="display:flex;align-items:center;gap:clamp(12px,1.6vw,20px)">' +
            '<img src="assets/img/rg-logo.webp" alt="" width="84" height="84" style="flex:none;width:clamp(52px,6vw,84px);height:clamp(52px,6vw,84px);border-radius:50%;object-fit:cover;display:block;border:2px solid rgba(255,255,255,.85);box-shadow:0 14px 30px -16px rgba(12,29,20,.45)">' +
            '<div class="gf-name" style="font-size:clamp(28px,4vw,54px);line-height:.94;font-weight:600;letter-spacing:-.045em;background:linear-gradient(120deg,#1B4332,#46761F);-webkit-background-clip:text;background-clip:text;-webkit-text-fill-color:transparent"><span style="display:block;white-space:nowrap">de Vries</span><span style="display:block;white-space:nowrap">GaLa-Bau</span></div>' +
            '</div>' +
            '<p class="gf-lead" style="margin:16px 0 0;font-size:14.5px;line-height:1.6;color:#3C5145;max-width:32ch">' + ABSATZ + '</p>' +
            '<div class="gf-social" style="display:flex;gap:10px;margin-top:20px">' +
            '<a class="gf-ig" href="https://www.instagram.com/dv_galabau/" target="_blank" rel="noopener noreferrer" aria-label="Instagram: @dv_galabau (öffnet in neuem Fenster)"><b><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false"><rect x="2.5" y="2.5" width="19" height="19" rx="5.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="17.6" cy="6.4" r="1.1" fill="currentColor" stroke="none"/></svg></b>Instagram <s>@dv_galabau</s></a>' +
            '</div>' +
            '</div>' +
            '<details class="gf-fold" open><summary>' + SP1.titel + '<i aria-hidden="true">▾</i></summary><div class="gf-sub">' +
              SP1.links.map(linkZeile).join('') +
              '</div></details>' +
            '<details class="gf-fold" open><summary>' + SP2.titel + '<i aria-hidden="true">▾</i></summary><div class="gf-sub">' +
              SP2.links.map(linkZeile).join('') +
              '</div></details>' +
            '<div style="display:flex;flex-direction:column;gap:11px;min-width:0">' +
            '<div style="font-size:11px;font-weight:600;letter-spacing:.2em;text-transform:uppercase;color:#46761F">' + KONTAKT_TITEL + '</div>' +
            '<a href="tel:051531552" style="font-size:19px;font-weight:600;color:#1B4332;letter-spacing:-.01em">05153 1552</a>' +
            '<a href="mailto:info@devries-galabau.de" style="font-size:15px;color:#26382E;text-decoration:none">info@devries-galabau.de</a>' +
            '<div style="font-size:14.5px;line-height:1.6;color:#3C5145">' + ZEITEN + '<br>' + ORT + '</div>' +
            '</div>' +
            '</div>' +
            '<div style="margin-top:clamp(24px,3.4vh,40px);padding-top:20px;border-top:1px solid rgba(16,35,26,.1);display:flex;flex-wrap:wrap;gap:12px;justify-content:space-between;font-size:13px;color:#4A5D51">' +
            '<span>© <span data-year>2026</span> ' + RECHTS + '</span>' +
            '<span>' + GEBIET + '</span>' +
            /* Der einzige Verweis nach aussen auf dieser Seite. "noopener"
               ist Pflicht: ohne das bekaeme die geoeffnete Seite ueber
               window.opener Zugriff auf dieses Fenster. */
            '<span>Webdesign &amp; Hosting: ' +
            '<a href="https://axion-studio.de" target="_blank" rel="noopener" ' +
            'style="color:#2C6E49;font-weight:600;text-decoration:none">Axion Studio</a></span>' +
            '</div>' +
            '</div>' +
          '</div>' +
        '</footer>';

      const ft = R.querySelector('footer');
      const L = Array.from(ft.children);
      this.$fvines = L[0];
      this.$vine = L[0].firstElementChild;
      this.$front = L[1].firstElementChild;
      this.$trunkL = L[2].firstElementChild;
      this.$trunkR = L[3].firstElementChild;
      this.$row = R.querySelector('.gf-row');

      Array.from(R.querySelectorAll('[data-year]')).forEach(el => { el.textContent = new Date().getFullYear(); });

      /* Die Linkspalten sind <details>. Am Desktop stehen sie offen und
         sehen aus wie zuvor; auf dem Handy sind sie zu, sonst waere die
         Fusszeile laenger als vorher statt kuerzer. */
      const mq = window.matchMedia('(max-width: 760px)');
      const falten = () => {
        Array.from(R.querySelectorAll('.gf-fold')).forEach(d => { d.open = !mq.matches; });
      };
      falten();
      if (mq.addEventListener) mq.addEventListener('change', falten);
      else if (mq.addListener) mq.addListener(falten);

      /* <details> kann seine Hoehe nicht von allein animieren: beim
         Schliessen ist der Inhalt sofort weg, beim Oeffnen sofort da.
         Deshalb den Klick abfangen, die Hoehe selbst fahren und open
         erst danach umsetzen. Bei reduzierter Bewegung ohne Animation. */
      const RUHIG = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
      const falteAnimieren = (det) => {
        const sub = det.querySelector('.gf-sub');
        if (!sub) return;
        const summary = det.querySelector('summary');
        summary.addEventListener('click', (e) => {
          if (RUHIG || det.__laeuft) return;
          e.preventDefault();
          det.__laeuft = true;
          const auf = !det.open;
          if (auf) det.open = true;
          const ziel = sub.scrollHeight;
          sub.style.overflow = 'hidden';
          sub.style.height = (auf ? 0 : ziel) + 'px';
          sub.style.opacity = auf ? '0' : '1';
          /* Erzwingt einen Layout-Durchlauf, sonst springt es ohne Uebergang. */
          void sub.offsetHeight;
          sub.style.transition = 'height .34s cubic-bezier(.16,1,.3,1), opacity .28s ease';
          sub.style.height = (auf ? ziel : 0) + 'px';
          sub.style.opacity = auf ? '1' : '0';
          const fertig = () => {
            sub.style.transition = ''; sub.style.height = '';
            sub.style.overflow = ''; sub.style.opacity = '';
            if (!auf) det.open = false;
            det.__laeuft = false;
          };
          sub.addEventListener('transitionend', function h(ev) {
            if (ev.propertyName !== 'height') return;
            sub.removeEventListener('transitionend', h); fertig();
          });
          /* Sicherheitsnetz, falls transitionend ausbleibt. */
          setTimeout(() => { if (det.__laeuft) fertig(); }, 600);
        });
      };
      Array.from(R.querySelectorAll('.gf-fold')).forEach(falteAnimieren);

      const mark = () => {
        Array.from(R.querySelectorAll('a')).forEach(a => {
          /* Dateiname ODER Beschriftung — siehe garden-header.js.
             Der Dateiname ueberlebt eine Umbenennung im Editor, die
             Beschriftung nicht. Beides zu pruefen haelt vorhandene Seiten
             lauffaehig und macht neue unabhaengig vom Text. */
          const ziel = (a.getAttribute('href') || '').split('/').pop();
          if ((a.textContent || '').trim() === active || (ziel && ziel === active)) {
            a.style.color = '#2C6E49';
            a.style.fontWeight = '600';
            a.setAttribute('aria-current', 'page');
          }
        });
      };
      mark();
      this.setupVines();
    }

    /* Auf breiten Schirmen stehen MEHR BAEUME. Die beiden aeusseren stehen
       fest im Markup; weitere Paare entstehen hier je nach Breite und
       ruecken nach innen. Sie sind kleiner und blasser, damit sie wie
       weiter hinten stehend wirken und nicht wie Kopien.
       Erzeugte Baeume tragen data-extra und werden vor dem Neuaufbau
       wieder entfernt — sonst vermehrten sie sich bei jedem Groessenwechsel. */
    baeumeSicherstellen(breite) {
      const R = this.R;
      const fuss = R.querySelector('footer');
      const anker = R.querySelector('.gf-wrap');
      if (!fuss || !anker) return Array.from(R.querySelectorAll('.gf-tree svg'));

      Array.from(R.querySelectorAll('.gf-tree[data-extra]')).forEach(function (e) { e.remove(); });

      var paare = breite >= 2300 ? 3 : (breite >= 1800 ? 2 : 1);
      for (var p = 1; p < paare; p++) {
        /* Abstand als VIELFACHES DER BAUMBREITE, nicht in Prozent des
           Fensters. In Prozent rissen sie mit wachsendem Schirm immer
           weiter auseinander (bei 2552 px lagen 140 px zwischen dem
           ersten und dem zweiten Baum); so bleibt die Gruppe bei jeder
           Breite gleich dicht und die Kronen ueberschneiden sich leicht. */
        var versatz = [0, 0.82, 1.35][p];
        /* Groesse WECHSELT ab, statt von aussen nach innen immer kleiner
           zu werden: gross — klein — gross. Eine gleichmaessige Staffelung
           liest sich wie eine Reihe abnehmender Kopien; der Wechsel gibt
           der Gruppe einen Rhythmus, wie er in einer echten Baumgruppe
           auch entsteht. Dasselbe gilt fuer die Deckkraft — sie folgt der
           Groesse, damit der kleinere Baum hinten steht und nicht blass
           wirkt. */
        var gr = [1, 0.72, 0.95][p];
        [['left', 'xMinYMax'], ['right', 'xMaxYMax']].forEach(function (s) {
          var d = document.createElement('div');
          d.className = 'gf-tree';
          d.setAttribute('data-extra', '1');
          /* Der Groessenfaktor wandert mit ans Element: Die Zeichen-
             schleife liest ihn dort und gibt groesseren Baeumen mehr
             Aeste und mehr Blaetter. */
          d.setAttribute('data-gr', gr.toFixed(2));
          d.setAttribute('style', 'position:absolute;' + s[0] +
            ':calc(clamp(140px,13vw,190px) * ' + versatz + ');top:' +
            Math.round(-210 * gr) + 'px;bottom:-14px;width:calc(clamp(140px,13vw,190px) * ' +
            gr.toFixed(2) + ');pointer-events:none;z-index:1;opacity:' +
            [1, 0.9, 0.97][p] + ';overflow:hidden');
          d.innerHTML = '<svg viewBox="0 0 290 900" preserveAspectRatio="' + s[1] +
            ' meet" aria-hidden="true" style="position:absolute;inset:0;width:100%;' +
            'height:100%;overflow:hidden"></svg>';
          fuss.insertBefore(d, anker);
        });
      }
      return Array.from(R.querySelectorAll('.gf-tree svg'));
    }

    setupVines() {
      const R = this.R;
      this.fvines = this.$fvines;
      const vsvg = this.$vine;
      this.blooms = [];
      this.trunks = [];
      this.fbf = [];
      this.canopy = [];
      const frontClr = this.$front;
      if (vsvg) vsvg.innerHTML = '';
      if (frontClr) frontClr.innerHTML = '';
      if (!vsvg) return;

      const ns2 = 'http://www.w3.org/2000/svg';
      const front = this.$front;
      const flowerHost = front || vsvg;
      /* DIE BLUMEN RICHTEN SICH NACH DER TATSAECHLICHEN BREITE.
         Vorher stand im Band fest viewBox="0 0 1600 104" zusammen mit
         preserveAspectRatio="none". Auf einem 2552 px breiten Schirm wurde
         damit alles um den Faktor 1,6 in die BREITE gezogen, waehrend die
         Hoehe gleich blieb — die Blueten waren flachgedrueckt. Und weil es
         trotzdem bei 26 Stueck blieb, standen sie zugleich halb so dicht:
         ein Abstand von 98 px statt 49 px.
         Jetzt entspricht eine Nutzeinheit einem Bildpunkt (viewBox-Breite =
         Pixelbreite), und die Anzahl waechst mit: eine Bluete je 49 px, das
         ist genau die Dichte, die das Design bei 1280 px hatte (26 auf
         1280). Der Deckel bei 140 ist eine Notbremse, keine Gestaltung. */
      const bandBreite = Math.max(320, Math.round(
        (front && front.parentNode && front.parentNode.getBoundingClientRect().width) || 1600));
      if (front) front.setAttribute('viewBox', '0 0 ' + bandBreite + ' 104');
      const blumenAnzahl = Math.max(14, Math.min(140, Math.round(bandBreite / 49)));
      const petalSets = [
        { p: '#FFFFFF', c: '#E8A81F', n: 8, r: 15, ry: 6.4 },
        { p: '#F6D46A', c: '#D08A22', n: 7, r: 13, ry: 5.8 },
        { p: '#F3B8C8', c: '#E0A93C', n: 6, r: 14, ry: 6.2 },
        { p: '#C9E3F7', c: '#E8A81F', n: 6, r: 12, ry: 5.4 }
      ];
      for (let k = 0; k < blumenAnzahl; k++) {
        const x = 30 + (k / blumenAnzahl) * (bandBreite - 60) + (Math.random() - 0.5) * 26;
        const baseY = 106;
        const h = 30 + Math.random() * 46;
        const lean = (Math.random() - 0.5) * 26;
        const g0 = document.createElementNS(ns2, 'g');
        g0.setAttribute('opacity', '0');
        flowerHost.appendChild(g0);
        const stem = document.createElementNS(ns2, 'path');
        stem.setAttribute('d', 'M 0 0 C ' + (lean * 0.3).toFixed(1) + ' ' + (-h * 0.4) + ' ' + (lean * 0.8).toFixed(1) + ' ' + (-h * 0.7) + ' ' + lean.toFixed(1) + ' ' + (-h).toFixed(1));
        stem.setAttribute('fill', 'none');
        stem.setAttribute('stroke', k % 3 ? '#3E8B45' : '#2A6E42');
        stem.setAttribute('stroke-width', '3');
        stem.setAttribute('stroke-linecap', 'round');
        g0.appendChild(stem);
        for (let j = 0; j < 2; j++) {
          const lf = document.createElementNS(ns2, 'ellipse');
          const sz = 11 - j * 2;
          lf.setAttribute('rx', String(sz));
          lf.setAttribute('ry', String(sz * 0.44));
          lf.setAttribute('fill', j ? '#5FAC2C' : '#3E8B45');
          const ly = -h * (0.34 + j * 0.24);
          lf.setAttribute('transform', 'translate(' + (lean * (0.3 + j * 0.3)).toFixed(1) + ',' + ly.toFixed(1) + ') rotate(' + (j ? 34 : -142) + ') translate(' + sz + ',0)');
          g0.appendChild(lf);
        }
        const set = petalSets[k % petalSets.length];
        const head = document.createElementNS(ns2, 'g');
        head.setAttribute('transform', 'translate(' + lean.toFixed(1) + ',' + (-h).toFixed(1) + ')');
        for (let q = 0; q < set.n; q++) {
          const pet = document.createElementNS(ns2, 'ellipse');
          pet.setAttribute('rx', String(set.r));
          pet.setAttribute('ry', String(set.ry));
          pet.setAttribute('cx', String(set.r));
          pet.setAttribute('fill', set.p);
          pet.setAttribute('transform', 'rotate(' + (q * (360 / set.n)) + ')');
          head.appendChild(pet);
        }
        const core = document.createElementNS(ns2, 'circle');
        core.setAttribute('r', String(set.r * 0.34));
        core.setAttribute('fill', set.c);
        head.appendChild(core);
        g0.appendChild(head);
        g0.setAttribute('transform', 'translate(' + x.toFixed(1) + ',' + baseY + ')');
        this.blooms.push({ el: g0, head: head, delay: 0.04 + (k % 9) * 0.03, ph: Math.random() * 6.28, x: x, lean: lean, h: h });
      }

      this.baeumeSicherstellen(bandBreite).forEach((tsvg, ti) => {
        if (!tsvg) return;
        /* 1 fuer die beiden aeusseren Baeume aus dem Markup, sonst der
           in baeumeSicherstellen gesetzte Wert. Je groesser der Baum,
           desto mehr Verzweigungen und Blaetter — sonst saehe ein
           kleiner Baum aus wie ein blosser Verkleinerungsmassstab des
           grossen. */
        const groesse = parseFloat(
          (tsvg.parentNode && tsvg.parentNode.getAttribute('data-gr')) || '1') || 1;
        const vielAeste = groesse >= 0.85;
        tsvg.innerHTML = '';
        /* Eigener Startwert je Baum, sonst saehen alle gleich aus. */
        let seed = 2411 + ti * 3163;
        const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
        const g = document.createElementNS(ns2, 'g');
        /* ti ist jetzt der Index UEBER ALLE Baeume, nicht mehr nur 0/1:
           gespiegelt wird deshalb bei ungeradem Index (rechte Seite). */
        if (ti % 2) g.setAttribute('transform', 'translate(290,0) scale(-1,1)');
        tsvg.appendChild(g);

        const barks = ['#3A2C1E', '#4B3826', '#5C4630'];
        const leafCols = ['#25562F', '#2F6E38', '#3E8B45', '#4C9A3C'];
        const tips = [];

        const taper = (x0, y0, x1, y1, cx, cy, w0, w1) => {
          const N = 12, Lp = [], Rr = [];
          for (let i = 0; i <= N; i++) {
            const u = i / N, iu = 1 - u;
            const px = iu * iu * x0 + 2 * iu * u * cx + u * u * x1;
            const py = iu * iu * y0 + 2 * iu * u * cy + u * u * y1;
            const dx = 2 * iu * (cx - x0) + 2 * u * (x1 - cx);
            const dy = 2 * iu * (cy - y0) + 2 * u * (y1 - cy);
            const m = Math.hypot(dx, dy) || 1;
            const nx = -dy / m, ny = dx / m;
            const w = (w0 + (w1 - w0) * u) * 0.5;
            Lp.push([px + nx * w, py + ny * w]);
            Rr.push([px - nx * w, py - ny * w]);
          }
          let d = 'M ' + Lp[0][0].toFixed(1) + ' ' + Lp[0][1].toFixed(1);
          for (let i = 1; i <= N; i++) d += ' L ' + Lp[i][0].toFixed(1) + ' ' + Lp[i][1].toFixed(1);
          for (let i = N; i >= 0; i--) d += ' L ' + Rr[i][0].toFixed(1) + ' ' + Rr[i][1].toFixed(1);
          return d + ' Z';
        };

        const cl = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
        const branch = (x0, y0, ang, len, w, depth) => {
          const spread = (rnd() - 0.5) * 0.34;
          const a1 = ang + spread * 0.5;
          const x1 = cl(x0 + Math.cos(a1) * len, 12, 244);
          const y1 = cl(y0 + Math.sin(a1) * len, 56, 880);
          const cx = x0 + Math.cos(ang - 0.26) * len * 0.55;
          const cy = y0 + Math.sin(ang - 0.26) * len * 0.55;
          const p = document.createElementNS(ns2, 'path');
          p.setAttribute('d', taper(x0, y0, x1, y1, cx, cy, w, Math.max(1.6, w * 0.34)));
          p.setAttribute('fill', barks[depth % 3]);
          g.appendChild(p);
          if (depth >= (vielAeste ? 2 : 1) || len < 46) { tips.push([x1, y1, 40 + rnd() * 24]); return; }
          const kids = depth === 0 ? (vielAeste ? 3 : 2) : (rnd() > 0.55 ? 2 : 1);
          for (let k = 0; k < kids; k++) {
            const off = (k - (kids - 1) / 2) * (0.55 + rnd() * 0.22);
            branch(x1 * 0.96 + x0 * 0.04, y1 * 0.96 + y0 * 0.04, a1 + off, len * (0.62 + rnd() * 0.16), w * 0.56, depth + 1);
          }
        };

        const spine = document.createElementNS(ns2, 'path');
        spine.setAttribute('d', taper(24, 910, 96, 300, 40, 600, 78, 26));
        spine.setAttribute('fill', barks[1]);
        g.appendChild(spine);
        const shade = document.createElementNS(ns2, 'path');
        shade.setAttribute('d', taper(46, 910, 104, 306, 60, 600, 30, 11));
        shade.setAttribute('fill', barks[0]);
        shade.setAttribute('opacity', '.55');
        g.appendChild(shade);
        [[-30, 918, 30, 856, 42], [86, 920, 52, 862, 34], [24, 924, 8, 872, 24]].forEach(r => {
          const rp = document.createElementNS(ns2, 'path');
          rp.setAttribute('d', taper(r[0], r[1], r[2], r[3], (r[0] + r[2]) / 2, r[1] - 6, r[4], 12));
          rp.setAttribute('fill', barks[1]);
          g.insertBefore(rp, spine);
        });
        for (let k = 0; k < 6; k++) {
          const u = k / 6;
          const fx = 30 + u * 62 + (rnd() - 0.5) * 8;
          const fy = 900 - u * 580;
          const fp = document.createElementNS(ns2, 'path');
          fp.setAttribute('d', 'M ' + fx + ' ' + fy + ' q ' + (5 + rnd() * 6) + ' -' + (30 + rnd() * 26) + ' ' + (2 + rnd() * 8) + ' -' + (62 + rnd() * 30));
          fp.setAttribute('fill', 'none');
          fp.setAttribute('stroke', k % 2 ? barks[0] : barks[2]);
          fp.setAttribute('stroke-width', String(2 + rnd() * 2));
          fp.setAttribute('opacity', '.4');
          fp.setAttribute('stroke-linecap', 'round');
          g.appendChild(fp);
        }

        branch(92, 316, -1.18, 150, 26, 0);
        branch(74, 452, -0.62, 118, 17, 1);
        branch(62, 588, -0.44, 96, 14, 1);
        branch(88, 372, -1.78, 120, 15, 1);
        branch(84, 404, -1.0, 126, 16, 1);
        branch(68, 520, -0.3, 104, 13, 1);

        this.trunks = this.trunks || [];
        this.canopy = this.canopy || [];
        tips.forEach((tp, ci) => {
          const cluster = document.createElementNS(ns2, 'g');
          cluster.setAttribute('opacity', '0');
          g.appendChild(cluster);
          const n = Math.max(8, Math.round((18 + rnd() * 8) * groesse));
          for (let k = 0; k < n; k++) {
            const a = rnd() * Math.PI * 2, r = Math.pow(rnd(), 0.6) * tp[2];
            const lx = cl(tp[0] + Math.cos(a) * r, 6, 252), ly = cl(tp[1] + Math.sin(a) * r * 0.78, 40, 890);
            const sz = 21 + rnd() * 16;
            const lf = document.createElementNS(ns2, 'path');
            lf.setAttribute('d', 'M 0 0 C ' + (sz * 0.3) + ' ' + (-sz * 0.42) + ' ' + (sz * 0.72) + ' ' + (-sz * 0.34) + ' ' + (sz * 1.1) + ' 0 C ' + (sz * 0.72) + ' ' + (sz * 0.34) + ' ' + (sz * 0.3) + ' ' + (sz * 0.42) + ' 0 0 Z');
            lf.setAttribute('fill', leafCols[Math.floor(rnd() * leafCols.length)]);
            lf.setAttribute('opacity', String(0.82 + rnd() * 0.18));
            lf.setAttribute('transform', 'translate(' + lx.toFixed(1) + ',' + ly.toFixed(1) + ') rotate(' + (rnd() * 360).toFixed(1) + ')');
            cluster.appendChild(lf);
          }
          cluster.style.transformBox = 'fill-box';
          cluster.style.transformOrigin = '50% 90%';
          if (!REDUCE) cluster.style.animation = 'gfSway ' + (5.4 + rnd() * 2.6).toFixed(2) + 's ease-in-out ' + (rnd() * 3).toFixed(2) + 's infinite';
          cluster.style.transition = 'opacity .8s ease';
          this.canopy.push({ el: cluster, delay: 0.02 + ci * 0.05 });
        });

        const tendrils = [
          { d: 'M 84 372 C 148 396 198 442 244 500 C 290 558 322 620 366 668', w: 4.6, nl: 13, delay: 0.3 },
          { d: 'M 70 486 C 138 512 186 560 228 618 C 270 676 300 736 344 780', w: 3.6, nl: 11, delay: 0.42 },
          { d: 'M 58 612 C 124 640 172 686 212 742 C 250 794 278 846 318 880', w: 3, nl: 10, delay: 0.52 }
        ];
        tendrils.forEach(td => {
          const tp = document.createElementNS(ns2, 'path');
          tp.setAttribute('d', td.d);
          tp.setAttribute('fill', 'none');
          tp.setAttribute('stroke', '#2A6E42');
          tp.setAttribute('stroke-width', String(td.w));
          tp.setAttribute('stroke-linecap', 'round');
          g.appendChild(tp);
          const tlen = tp.getTotalLength();
          tp.style.strokeDasharray = tlen;
          tp.style.strokeDashoffset = tlen;
          const lv = [];
          const nl = Math.max(4, Math.round(td.nl * groesse));
          for (let k = 0; k < nl; k++) {
            const fr = 0.1 + (k / nl) * 0.88;
            const pt = tp.getPointAtLength(tlen * fr);
            const p2 = tp.getPointAtLength(Math.min(tlen, tlen * fr + 6));
            const ang = Math.atan2(p2.y - pt.y, p2.x - pt.x) * 180 / Math.PI;
            const lf = document.createElementNS(ns2, 'ellipse');
            const sz = 14 - (k % 3) * 3;
            lf.setAttribute('rx', String(sz));
            lf.setAttribute('ry', String(sz * 0.46));
            lf.setAttribute('fill', k % 3 === 0 ? '#4C9A3C' : (k % 3 === 1 ? '#2F6E38' : '#6FB52B'));
            lf.setAttribute('opacity', '0');
            g.appendChild(lf);
            lv.push({ el: lf, fr: fr, x: pt.x, y: pt.y, side: k % 2 ? 1 : -1, ang: ang, ph: rnd() * 6.28 });
          }
          this.trunks.push({ path: tp, len: tlen, delay: td.delay, leaves: lv });
        });

        /* Falter nur an den beiden aeusseren Baeumen. Mit sechs Baeumen
           waeren es sonst zwoelf — das flattert die Fusszeile zu. */
        if (ti > 1) return;
        this.fbf = this.fbf || [];
        const cols = [['#FFFFFF', '#E7EFE2'], ['#F6D46A', '#E0A93C'], ['#F3B8C8', '#DE93AA']];
        for (let k = 0; k < 2; k++) {
          const bf = document.createElementNS(ns2, 'g');
          const cc = cols[(ti * 2 + k) % 3];
          const wl = document.createElementNS(ns2, 'ellipse');
          const wr = document.createElementNS(ns2, 'ellipse');
          [wl, wr].forEach((w, q) => {
            w.setAttribute('rx', '11'); w.setAttribute('ry', '7.4');
            w.setAttribute('cx', q ? '9' : '-9');
            w.setAttribute('fill', cc[q]);
            w.setAttribute('opacity', '.95');
            bf.appendChild(w);
          });
          const bd = document.createElementNS(ns2, 'ellipse');
          bd.setAttribute('rx', '2.4'); bd.setAttribute('ry', '7');
          bd.setAttribute('fill', '#2E3B2E');
          bf.appendChild(bd);
          bf.setAttribute('opacity', '0');
          g.appendChild(bf);
          this.fbf.push({ el: bf, wl: wl, wr: wr, ph: (ti * 2 + k) * 1.9, sp: 0.2 + k * 0.07, cx: 150 + k * 60, cy: 520 + k * 140, rx: 100 + k * 32, ry: 130 + k * 40 });
        }
      });

      this.vineHost = vsvg;
      if (this.vmx == null) { this.vmx = -999; this.vmy = -999; }
      if (!this.vineMouseBound && !REDUCE) {
        this.vineMouseBound = true;
        window.addEventListener('mousemove', e => {
          const host = this.vineHost;
          if (!host) return;
          const b = host.getBoundingClientRect();
          if (!b.width) return;
          this.vmx = ((e.clientX - b.left) / b.width) * 1600;
          this.vmy = ((e.clientY - b.top) / b.height) * 230;
        }, { passive: true });
      }
      this.vinesReady = true;
    }

    start() {
      cancelAnimationFrame(this.raf);
      const loop = () => { this.raf = requestAnimationFrame(loop); this.frame(); };
      this.raf = requestAnimationFrame(loop);
    }

    disconnectedCallback() {
      cancelAnimationFrame(this.raf);
      /* Der Horcher haengt am FENSTER, nicht am Element — ohne das hier
         ueberlebt er die Fusszeile und ruft ins Leere. */
      if (this.__onResize) window.removeEventListener('resize', this.__onResize);
    }

    frame() {
      if (!this.fvines) return;
      /* Bei reduzierter Bewegung wird die Szene einmal in den Endzustand
         gesetzt und die Schleife dann angehalten — sichtbar bleibt alles. */
      const t = REDUCE ? 0 : performance.now() * 0.001;

      if (this.trunks && this.fvines) {
        const tr0 = this.fvines.getBoundingClientRect();
        const tp = REDUCE ? 1 : Math.min(1, Math.max(0, (window.innerHeight + 120 - tr0.top) / (window.innerHeight * 0.8)));
        for (const tk of this.trunks) {
          const v = Math.min(1, Math.max(0, (tp - tk.delay) / 0.55));
          const ez = v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
          tk.path.style.strokeDashoffset = (tk.len * (1 - ez)).toFixed(1);
          for (const lf of tk.leaves) {
            const lvv = Math.min(1, Math.max(0, (ez - lf.fr * 0.9) / 0.16));
            if (lvv <= 0.004) { if (lf.el.getAttribute('opacity') !== '0') lf.el.setAttribute('opacity', '0'); continue; }
            const sway = Math.sin(t * 0.7 + lf.ph) * 7;
            lf.el.setAttribute('opacity', (lvv * 0.96).toFixed(3));
            lf.el.setAttribute('transform', 'translate(' + lf.x.toFixed(1) + ',' + lf.y.toFixed(1) + ') rotate(' + ((lf.ang || 0) + lf.side * 42 + sway).toFixed(1) + ') scale(' + lvv.toFixed(3) + ')');
          }
        }
      }

      if (this.canopy && this.canopy.length && this.fvines) {
        const cr0 = this.fvines.getBoundingClientRect();
        const cp0 = REDUCE ? 1 : Math.min(1, Math.max(0, (window.innerHeight + 160 - cr0.top) / (window.innerHeight * 0.8)));
        for (const cl of this.canopy) {
          const on = cp0 > cl.delay;
          if (cl.__on === on) continue;
          cl.__on = on;
          cl.el.setAttribute('opacity', on ? '1' : '0');
        }
      }

      /* WIE WEIT STEHT DER BLUMENSTREIFEN IM BILD?
         Einmal je Bild ausgerechnet und von Faltern UND Blueten benutzt —
         vorher holte sich jeder Block sein eigenes getBoundingClientRect.

         Der Streifen klebt am SEITENENDE. Sein Oberrand kommt deshalb nie
         weiter als rund 276 px ueber den Fensterboden hinaus, egal wie
         gross der Schirm ist. Die alte Rechnung teilte diesen KONSTANTEN
         Weg durch 0,6 bzw. 0,7 mal die FENSTERHOEHE — je hoeher das
         Fenster, desto kleiner das Ergebnis. Am Seitenende gemessen:
         0,49 bei 800 px Fensterhoehe, 0,30 bei 1308 px, 0,27 bei 1440 px.
         Die Blueten erreichten damit nie ihre volle Deckkraft (bei 1308 px
         hoechstens 0,61), und die spaeteste Gruppe (Verzoegerung 0,28)
         erschien ab etwa 1400 px Fensterhoehe ueberhaupt nicht mehr. Auf
         einem grossen Schirm war vom Blumenband so gut wie nichts zu sehen
         — genau so gemeldet.

         Jetzt wird durch die HOEHE DES STREIFENS geteilt. Der Wert haengt
         damit nur noch davon ab, wie weit der Streifen im Bild steht, und
         erreicht auf jedem Schirm 1. */
      let fpStreifen = null;
      if (this.fvines) {
        const fr0 = this.fvines.getBoundingClientRect();
        fpStreifen = REDUCE ? 1 : Math.min(1, Math.max(0,
          (window.innerHeight + 60 - fr0.top) / Math.max(1, fr0.height)));
      }

      if (this.fbf && this.fbf.length && this.fvines) {
        const bv = fpStreifen;
        for (const bf of this.fbf) {
          if (bv < 0.05) { if (bf.el.getAttribute('opacity') !== '0') bf.el.setAttribute('opacity', '0'); continue; }
          const a2 = t * bf.sp + bf.ph;
          const bx = bf.cx + Math.cos(a2) * bf.rx + Math.sin(a2 * 2.1) * 12;
          const by = bf.cy + Math.sin(a2 * 1.3) * bf.ry * 0.5 + Math.cos(a2 * 3.3) * 10;
          const dir = Math.cos(a2) > 0 ? 1 : -1;
          const flap = 0.3 + Math.abs(Math.sin(t * 7.4 + bf.ph)) * 0.7;
          bf.wl.setAttribute('transform', 'scale(' + flap.toFixed(3) + ',1)');
          bf.wr.setAttribute('transform', 'scale(' + flap.toFixed(3) + ',1)');
          bf.el.setAttribute('opacity', (bv * 0.95).toFixed(3));
          bf.el.setAttribute('transform', 'translate(' + bx.toFixed(1) + ',' + by.toFixed(1) + ') rotate(' + (Math.sin(t * 1.3 + bf.ph) * 12).toFixed(1) + ') scale(' + dir + ',1)');
        }
      }

      if (this.fvines && this.blooms && this.blooms.length) {
        const fp = fpStreifen;
        for (const bl of this.blooms) {
          const v = Math.min(1, Math.max(0, (fp - bl.delay) / 0.42));
          const ez = v < 0.5 ? 2 * v * v : 1 - Math.pow(-2 * v + 2, 2) / 2;
          if (ez <= 0.004) { if (bl.el.getAttribute('opacity') !== '0') bl.el.setAttribute('opacity', '0'); continue; }
          let near = 0;
          if (this.vmx > -900) {
            const dx = this.vmx - bl.x, dy = (this.vmy - (106 - bl.h)) * 1.4;
            near = Math.max(0, 1 - Math.hypot(dx, dy) / 170);
          }
          const sway = Math.sin(t * 0.9 + bl.ph) * 3.4 + near * 7;
          bl.el.setAttribute('opacity', ez.toFixed(3));
          bl.el.setAttribute('transform', 'translate(' + bl.x.toFixed(1) + ',106) rotate(' + sway.toFixed(2) + ') scale(' + (0.6 + ez * 0.4).toFixed(3) + ')');
          bl.head.setAttribute('transform', 'translate(' + bl.lean.toFixed(1) + ',' + (-bl.h).toFixed(1) + ') rotate(' + (t * 8 + bl.ph * 20).toFixed(1) + ') scale(' + (0.9 + near * 0.22).toFixed(3) + ')');
        }
      }

      /* Reduzierte Bewegung: ein Durchlauf genügt, danach anhalten. */
      if (REDUCE) cancelAnimationFrame(this.raf);
    }
  }
  if (!window.customElements.get('garden-footer')) window.customElements.define('garden-footer', GardenFooter);
})();
