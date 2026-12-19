# Królestwa w AudioFoley

Zacznij od [stanu projektu](PROJECT_STATE.md). Pracujemy na feature/kingdoms nad jedną malowaną doliną. Wzorzec służy wyłącznie do porównań. Odrzucony eksperyment Three.js jest dostępny w historii ff7eeef.

- [Orkiestracja i wznowienie](ORCHESTRATOR.md), [plan etapów](ROADMAP.md), [zadania](TASKS.md)
- [Kierunek artystyczny](ART_DIRECTION.md), [biblioteka grafik](ASSETS.md), [architektura i mapowanie zdarzeń](ARCHITECTURE.md)
- [Decyzje](DECISIONS.md), [historia](PROGRESS.md), [procedury i wyniki](QA.md), [kadry aplikacji](screenshots/)

## Wzorzec właściciela

![Wzorzec malarskiej doliny](reference.png)

## GATE 1 - działająca aplikacja

Po zainstalowaniu zależności projektu uruchom `npm run kingdoms` w katalogu repozytorium i otwórz [Demo](http://127.0.0.1:47839/?world=kingdoms#demo). Spróbuj H, zbliż most kółkiem i śledź tragarza za chatą. Przeciąganie przesuwa mapę, 0 przywraca panoramę. Jeśli ruch jest zatrzymany, sprawdź systemowe ograniczenie animacji. Odbiór dotyczy wyglądu i ruchu. Trasy są pokazowe.

![Zrzut aplikacji z interfejsem](screenshots/interface.jpg)

[Panorama 2560 × 1440](screenshots/panorama.jpg) · [Brama i domy](screenshots/castle.jpg) · [Tragarze i tartak](screenshots/sawmill.jpg) · [Przejście przez most](screenshots/bridge.jpg) · [Nagranie z Chromium](screenshots/demo.mp4)

Wszystkie powyższe obrazy i nagranie pochodzą z działającej aplikacji w trybie Demo. Wzorzec u góry jest osobnym obrazem. W porównaniu ze wzorcem dolina ma szersze odstępy między zabudowaniami, mniej warsztatów nad wodą i spokojniejszy rynek. Zbliżenia ujawniają różnicę między rozdzielczością podłoża a sprite'ów.
