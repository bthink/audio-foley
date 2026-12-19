# Zadania

P0 warunkuje odbiór, P1 rozwija zakres, P2 opcjonalne. Numery w kolumnie zależności oznaczają KNG-XXX. Role według [zasad](ORCHESTRATOR.md), O oznacza orkiestratora. Statusy TODO, READY, IN_PROGRESS, REVIEW, BLOCKED i DONE. Przy zadaniach otwartych ostatnia kolumna wskazuje planowany wynik.

| ID | Nazwa i zakres | P | Po | Rola | Kryterium odbioru | Status | Wynik |
| --- | --- | --- | --- | --- | --- | --- | --- |
| KNG-001 | Inwentaryzacja danych i starego demo | P0 | - | O | Zweryfikowany przepływ i kadr | DONE | [stary widok](screenshots/legacy.png) |
| KNG-002 | Analiza ilustracji i skali | P0 | 001 | A | Pomiary i reguły porównań | DONE | [styl](ART_DIRECTION.md) |
| KNG-003 | Ocena trzech rendererów i integracji | P0 | 001 | C | Kontrakt i koszty alternatyw | DONE | [D02](DECISIONS.md) |
| KNG-004 | Procedura przygotowania grafik | P0 | 001 | B | Kontrola alfa, skali i punktów styku | DONE | [katalog](ASSETS.md) |
| KNG-005 | Organizacja, zależności i bramki | P0 | 002,003,004 | O | Spójny zestaw dokumentów | DONE | [indeks](README.md) |
| KNG-010 | Próbka domu, dębu i tragarza | P0 | 005 | B/O | Wycinki bez obwódek w skali świata | DONE | orchard.webp |
| KNG-011 | Kamera 2D i granice | P0 | 005 | C | Testy zoom, resize, reset, pan | DONE | camera.js |
| KNG-012 | Podłączenie widoku i plików lokalnych | P0 | 010,011 | O | Działający canvas i powrót do 3D | DONE | app.js, server.js |
| KNG-020 | Ułożenie doliny i architektury | P0 | 012 | E/O | Rozpoznawalne budynki, drogi, pole i przeprawa | DONE | valley.js |
| KNG-021 | Chód i trasy pokazowe | P0 | 010 | B/O | Minimum trzy postacie, widoczny ładunek i okluzja | DONE | walkers.js |
| KNG-022 | Przepływ wody i dym | P0 | 020 | C/O | Bez efektów na brzegu i poza kominami | DONE | water.js, valley.js |
| KNG-023 | Kontrola techniczna i wizualna | P0 | 020,021,022 | A/F | Niezależna ocena, poprawki i powtórne testy | DONE | QA.md |
| KNG-024 | Prezentacja i GATE 1 | P0 | 023 | O | Właściciel zatwierdza kadry i ruch | REVIEW | [kadry](README.md), oczekuje na decyzję |
| KNG-030 | Model mieszkańca i zawodów | P0 | 024 | D | Deterministyczne stany i animacje zadania | BLOCKED | model i testy |
| KNG-031 | Graf dróg i obejścia przeszkód | P0 | 030 | D/E | Trasa przez most, brak trasy i zmiana przeszkody | TODO | testy tras |
| KNG-032 | Przydział pracy i rytm dnia | P1 | 031 | D | Zajętość, zwolnienie, powrót do zajęć | TODO | test harmonogramu |
| KNG-040 | Zapasy i rezerwacje | P0 | 032 | D | Dwa żądania nie wydają jednego zasobu dwukrotnie | TODO | bilans |
| KNG-041 | Wycinka i transport | P0 | 040 | D/B | Widać drwala, odbiór i dostawę do tartaku | TODO | trasa |
| KNG-042 | Deski, wóz i budowa | P0 | 041 | D/B | Surowiec znika raz, budynek zmienia etap | TODO | łańcuch |
| KNG-043 | Rolnictwo i rozwój infrastruktury | P1 | 040 | D/E | Zbiór, młyn i dostawa działają bez AI | TODO | drugi łańcuch |
| KNG-050 | Adapter sześciu zdarzeń | P0 | 042,043 | D | Mapowanie i alert także przy reduce | TODO | test adaptera |
| KNG-051 | Kolejki równoległe i agregacja | P0 | 050 | D | Seria >64, luki i dwa źródła bez duplikatów | TODO | test obciążenia |
| KNG-052 | Trwałość i bezczynność | P0 | 051 | D/F | Restart, dwie karty, Demo i Live bez wpływu na liczniki | TODO | test migracji |
| KNG-053 | GATE 2 | P0 | 052 | O | Zgoda po demonstracji produkcji i AI | TODO | decyzja |
| KNG-060 | Regiony i tożsamość osad | P0 | 053 | E | Trzy topografie i stabilna lokalizacja po restarcie | BLOCKED | mapa |
| KNG-061 | Kuźnia, kopalnia i kamieniołom | P1 | 060 | B/E | Rozpoznawalny warsztat i praca przy każdym obiekcie | TODO | atlas |
| KNG-062 | Szlaki handlowe i karawany | P1 | 060,061 | D | Dostawa między osadami, obsługa archiwizacji | TODO | test szlaków |
| KNG-070 | Oświetlenie, doba i pogoda | P1 | 062 | C | Czytelny alert także nocą i w deszczu | TODO | kadry |
| KNG-071 | Flora, ptaki i zwierzęta | P1 | 062 | B/E | Różne pętle, zdarzenia i zatrzymanie przy reduce | TODO | animacje |
| KNG-072 | Ocena dźwięku przestrzennego | P2 | 070 | O | Decyzja o opcji bez kolizji z hookami i muted | TODO | decyzja |
| KNG-080 | Profilowanie i optymalizacja atlasów | P0 | 070,071,072 | C/F | Porównanie pomiarów przed i po | TODO | profil |
| KNG-081 | Stabilność i pełna regresja | P0 | 080 | F | Test dwugodzinny, wszystkie światy i dane | TODO | raport |
| KNG-082 | Instrukcja i GATE 3 | P0 | 081 | O | Aktualne dokumenty, wyniki i akceptacja właściciela | TODO | wydanie lokalne |
