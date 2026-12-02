# PapouPrint Companion — 0.2.0 DEV

Lokální webová administrace, **nikoli firmware**. Funguje i s originální MK4S a nepotřebuje žádnou fyzickou úpravu desky.

```sh
cd papouprint/companion
python3 server.py
```

Otevři http://127.0.0.1:8765. Python 3.10+; server nepřijímá žádné zapisovací požadavky. Připojení vyžaduje důvěryhodnou lokální síť a nakonfigurovaný PrusaLink. Zkopíruj printers.example.json jako printers.local.json, vyplň lokální IPv4 a klíč, na Linuxu chmod 600 printers.local.json, restartuj server. Klíče nikdy necommituj. Implementace podporuje X-Api-Key, ověření proti skutečné MK4S zatím neproběhlo. Nepodporuje jiné autentizační režimy.

Funkce: přehled více tiskáren, živé teploty a stav, manuální historie dokončených výtisků, inventář cívek a odhad nákladů, vlastní intervaly údržby, majitel, motiv, oblíbené, JSON zálohy evidence, lokální oznámení při změně stavu, odkaz na oficiální integraci Home Assistant. Všechny účetní hodnoty vycházejí z ručně zadaných dat. Nejde o automatickou historii skutečných tisků, push server ani správu nastavení tiskárny. Záloha neobsahuje síťovou konfiguraci tiskárny ani klíče. Data jsou v localStorage konkrétního prohlížeče, zálohuj je.

Testy: python3 -m unittest -v test_server.py; node --check app.js. Skutečné připojení, prohlížečové testy a hardware zatím neověřeny.

Síťová vrstva používá pouze GET /api/v1/status, odmítá přesměrování a nepřijímá libovolné adresy od prohlížeče. Nezpřístupňuj server mimo localhost. Přístup k HTTP API po LAN není šifrovaný.
