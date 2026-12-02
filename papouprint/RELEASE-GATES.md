# PapouPrint OS — cesta k 1.0.0

**0.2.0-dev. Nejde o hardware-ověřený release. NEFLASHOVAT.**

Základ: Prusa Buddy 8.0.2, upstream commit b1043d68be188ad27ea72a14e160140e30e589f0.
Poslední zelený CI: 7212b406e1827eecc512b9b3a02204acd96f1f1b (run 46850562953).
Nové změny: 7 samostatných ikon s normálním, aktivním a zakázaným stavem (21 PNG); upravené rozmístění dlaždic; startup progress branding; dva informační řádky v původních statistikách. Zůstávají původní akce, chybové dialogy, footer, tiskové jádro i bezpečnostní kód. Grafika je pro MK4 rodinu, nikoli výhradně pro jednu fyzickou MK4S.

## Další vývoj

- [x] Základní branding a zelené CI 0.1.0
- [x] Zdrojové změny 0.2.0: home tiles, startup, statistiky
- [ ] Nové CI pro 0.2.0 (build + unit testy + PNG kontrola)
- [ ] Emulátor: funkční start a kontrola všech stavů displeje
- [ ] Dokončení nativního designu dalších obrazovek, témat a uživatelských nastavení
- [ ] Companion: statistiky skutečných tisků, inventář, kalkulace, údržba, notifikace, zálohy, fleet
- [ ] Revize zdrojového diffu a porovnání flash/RAM s originálem
- [ ] Odborná nezávislá kontrola a ověření recovery na vyhrazeném hardwaru
- [ ] Supervidované fyzické testy a písemné záznamy
- [ ] Rozhodnutí o vydání 1.0.0

## Emulátor (Ubuntu 24.04, Python 3.12)

Z rootu checkoutu:

```sh
python3 -m venv .venv
. .venv/bin/activate
pip install -r requirements.txt
pip install 'click~=8.1.3'
python utils/build.py --preset mk4 --build-type release --bootloader no
python utils/simulator build/mk4_release_noboot --printer MK4
```

Emulaci zatím nikdo neověřil. Není zárukou chování fyzické tiskárny.
 
## Kontrolní protokol

Ke každému výsledku ulož commit SHA, datum, tester, zařízení a log/screenshot.
Testy: první start/restart, čitelnost všech menu, dotyk a enkodér, zakázané stavy USB/MMU, návrat z menu, viditelnost teplot a chyb, srovnání s originálem. Pozdější fyzické testy pouze s odborným dozorem na testovací tiskárně, nikoli na produkčním zařízení bez nezávislé revize. Jakákoli odchylka bezpečnostních funkcí = stop a nevydat. Neobcházet podpis ani ochrany. Před nasazením ověřit obnovu originálního FW a stav bootloaderu.

CI nepřikládá flashovatelné soubory. Úspěšný build a unit testy nejsou hardware certifikace. Nevydávat 1.0.0, dokud nejsou brány doložené.
