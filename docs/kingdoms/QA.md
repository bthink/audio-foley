# Weryfikacja

1. Uruchom npm test (potrzebny lokalny listen). Używaj cityServer z katalogiem tymczasowym do zmian Na żywo. Sprawdź HTTP, MIME, brak niejawnego dostępu do plików i brak zewnętrznych żądań.
2. Otwórz /?world=kingdoms#demo. Zapisz rzeczywiste kadry z UI i po H, panoramę 2560 × 1440 i zbliżenia. Sprawdź wymiary, kontury, światło i czytelność zgodnie z [kierunkiem](ART_DIRECTION.md). Obserwuj stopy na drodze, zasłanianie przy ścianie, dym na kominie i wodę poza brzegami. Porównaj różne czasy animacji.
3. Przetestuj kółko, przeciąganie, reset 0, H i powrót, zmianę rozmiaru, wąski kadr, pełny ekran, wyjście i ponowne wejście. Przy reduce po ustabilizowaniu dwa kadry canvas mają być identyczne do interakcji. Po ukryciu karty czas nie powinien przeskakiwać. Zbierz błędy konsoli i brakujące zasoby.
4. Sprawdź Demo, Na żywo, panel, centrum, archiwizację, przywracanie oraz pełny cykl ośmiu światów. Porównaj stan i liczniki. W kolejnych fazach dodaj testy równoległych dostaw, 64+ zdarzeń, restartu i wielogodzinnej bezczynności.
5. Cele robocze dla desktopu przy 2560 × 1440 to co najmniej 24 klatki/s animacji, p95 pracy JS poniżej 16 ms, brak ciągłego wzrostu pamięci po 10 przełączeniach. Mierz oddzielnie odstępy prezentacji i CPU, liczbę obiektów, JS heap i rozmiar zdekodowanych tekstur. Profil docelowy fazy 8 na Macu przy 1, 10, 100 projektach i po dwóch godzinach. Nie utożsamiaj headless z pomiarem GPU docelowego monitora.

## Punkt wyjścia

Chromium headless, testowy serwer 127.0.0.1, Demo 1280 × 720. [Stary widok](screenshots/legacy.png) zawiera powtarzalne wyspy i uproszczone modele. Podczas zrzutu ostrzeżenia WebGL ReadPixels. Kadry robocze atlasów nie są screenshotami aplikacji.

## Wyniki GATE 1, 2026-12-19

- Node 22.23.1, npm test 25/25, w tym 4 testy kamery, 3 testy chodu (90 s próbkowania, współrzędne, most, trasy i klatki) i test listy dozwolonych plików. Sam test dawnej funkcji settlement nie sprawdza działania nowej gospodarki.
- Dodatkowy [test przeglądarkowy](../../megabase/kingdoms/tests/browser.js) 1/1. Używa tymczasowych city.json i config.json. Uruchom `node --test megabase/kingdoms/tests/browser.js` z dostępnym modułem Playwright i Chromium. Można wskazać ścieżkę do index.mjs zmienną PLAYWRIGHT_MODULE. Test nie jest zależnością aplikacji.
- Niezależne QA w Chromium headless obejmowało dwa cykle ośmiu światów, Demo, Na żywo, centrum, archiwizację i przywracanie. Brak błędów konsoli, HTTP i połączeń zewnętrznych. Po naprawie nawigacji potwierdzono czytelność przy szerokościach 320 i 390 px. Alert po przywróceniu projektu otrzymuje pierwszeństwo i czerwone tło #851e14 również w trybie reduce. Znika po kolejnym zdarzeniu tego projektu.
- Potwierdzono pełny ekran, ukrycie interfejsu, start 2D z wyłączonym kontekstem WebGL, pauzę po wyjściu z widoku, identyczne piksele przy ograniczeniu ruchu, zmianę po zoomie i przeciąganiu oraz odtworzenie kadru klawiszem 0. Symulowane visibilitychange zatrzymało i wznowiło rysowanie. W tym środowisku zamrożenie przez CDP nie wysłało rzeczywistego zdarzenia widoczności. Fizyczne przełączanie okien na Macu pozostaje do sprawdzenia.
- Art Director porównał pierwsze kadry ze wzorcem i ponownie ocenił cztery kadry po poprawkach. Obaj strażnicy są widoczni i tartak ma własną polanę. Sprawdzono serię 16 próbek przejścia przy chacie, w tym zniknięcie całej sylwetki i powrót przed fasadę. Animacja ma tylko boczne kierunki chodu. Możliwe jest mijanie się postaci na tej samej wysokości. Na zbliżeniu schody, kłody i most są bardziej miękkie od budynków. Wewnętrzny przegląd zakończony, akceptacja właściciela otwarta.

### Pomiar przy integracji

Chromium headless, bufor 2560 × 1440, po rozgrzaniu 126 rysowań w około 4,2 s na próbę. Zliczano wywołania ustawiające transformację głównego canvas 2D i czas ich funkcji requestAnimationFrame. To czas obsługi klatki w przeglądarce, bez pomiaru fizycznej prezentacji na GPU. Pomiar przed ostatnią korektą położenia kilku sprite'ów i terenu.

| Projekty w migawce | Utworzone etykiety | Rysowania/s | p95 obsługi klatki |
| ---: | ---: | ---: | ---: |
| 1 | 1 | 30,0 | 13,6 ms |
| 10 | 8 | 30,0 | 13,5 ms |
| 100 | 8 | 30,0 | 13,5 ms |

Każdy pomiar obejmuje tę samą dolinę, 32 obiekty scenografii i 14 ruchomych postaci. Brak pomiaru dla 100 odrębnych osad. Osiem WebP wymaga ok. 44,2 MiB przy dekodowaniu do RGBA. Po rozgrzaniu i dziesięciu kolejnych cyklach Miasto / Królestwa w Demo przy 1280 × 720 sterta JS po wymuszonym GC zmieniła się z 5,09 do 5,53 MB (maks. 5,60 MB). Krótka próba nie rozstrzyga o stabilności długoterminowej. Pierwszą próbę przerwano w 3D przy 100 projektach, gdy zmiana samego fragmentu adresu nie włączyła Demo. Powtórkę wykonano z pełnym załadowaniem Demo. Obciążenie 3D przy 100 projektach wymaga osobnego badania.
