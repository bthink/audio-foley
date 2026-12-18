# Weryfikacja

1. Uruchom npm test (potrzebny lokalny listen). Używaj cityServer z katalogiem tymczasowym do zmian Na żywo. Sprawdź HTTP, MIME, brak niejawnego dostępu do plików i brak zewnętrznych żądań.
2. Otwórz /?world=kingdoms#demo. Zapisz rzeczywiste kadry z UI i po H, panoramę 2560 × 1440 i zbliżenia. Sprawdź wymiary, kontury, światło i czytelność zgodnie z [kierunkiem](ART_DIRECTION.md). Obserwuj stopy na drodze, zasłanianie przy ścianie, dym na kominie i wodę poza brzegami. Porównaj różne czasy animacji.
3. Przetestuj kółko, przeciąganie, reset 0, H i powrót, zmianę rozmiaru, wąski kadr, pełny ekran, wyjście i ponowne wejście. Przy reduce po ustabilizowaniu dwa kadry canvas mają być identyczne do interakcji. Po ukryciu karty czas nie powinien przeskakiwać. Zbierz błędy konsoli i brakujące zasoby.
4. Sprawdź Demo, Na żywo, panel, centrum, archiwizację, przywracanie oraz pełny cykl ośmiu światów. Porównaj stan i liczniki. W kolejnych fazach dodaj testy równoległych dostaw, 64+ zdarzeń, restartu i wielogodzinnej bezczynności.
5. Cele robocze dla desktopu przy 2560 × 1440 to co najmniej 24 klatki/s animacji, p95 pracy JS poniżej 16 ms, brak ciągłego wzrostu pamięci po 10 przełączeniach. Mierz oddzielnie odstępy prezentacji i CPU, liczbę obiektów, JS heap i rozmiar zdekodowanych tekstur. Profil docelowy fazy 8 na Macu przy 1, 10, 100 projektach i po dwóch godzinach. Nie utożsamiaj headless z pomiarem GPU docelowego monitora.

## Punkt wyjścia

Chromium headless, testowy serwer 127.0.0.1, Demo 1280 × 720. [Stary widok](screenshots/legacy.png) zawiera powtarzalne wyspy i uproszczone modele. Podczas zrzutu ostrzeżenia WebGL ReadPixels. Kadry robocze atlasów nie są screenshotami aplikacji.
