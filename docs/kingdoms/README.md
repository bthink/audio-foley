# Królestwa - plan pracy między sesjami

**Stan:** przed prototypem graficznym. Gałąź `feature/kingdoms`. Ostatnia implementacja `ff7eeef` to działający eksperyment Three.js. Użytkownik odrzucił jego kierunek wizualny. Nowa wersja 2D nie jest jeszcze zaimplementowana.

## Wzorzec wybrany przez użytkownika

![Błękitny zamek, tętniąca osada](reference.png)

Otwórz [oryginał](reference.png) przed pracą nad grafiką. To wzorzec do porównań. W docelowej scenie postacie, zabudowa, woda i roślinność powinny być osobnymi elementami.

- Jedna ciągła dolina widziana z góry pod stałym kątem. Rzeka, skarpy i kręte drogi wyznaczają miejsca pod zabudowę. Unikaj okrągłych platform i powtarzalnych układów osad.
- Malowane sprite'y z wyraźnym konturem. Jasny kamień i kobaltowe dachy zamku, ceglastoczerwone dachówki, złote zboże, turkusowa woda i głęboki cień pod drzewami.
- Z daleka widać funkcję każdego miejsca. Z bliska można śledzić pojedynczego tragarza i rozpoznać, co niesie. Zachowaj czytelne drogi między gęstymi skupiskami detali.
- Osada żyje podczas przerw. Zdarzenia AI inicjują zadania, których przebieg można obserwować. Samo czekanie na kolejny próg modułów było zbyt statyczne.

## Następna sesja - jeden fragment doliny

1. Uruchom `npm start` i obejrzyj [obecne demo](http://127.0.0.1:47831/?world=kingdoms#demo). Zapisz kadr porównawczy. Sprawdź wybór świata w [app.js](../../megabase/app.js), cykl renderowania w [city.js](../../megabase/city.js) i listę plików serwowanych przez [server.js](../../megabase/server.js).
2. Przygotuj próbkę w skali docelowej. Zacznij od chaty, drzewa i tragarza na ścieżce. Sprawdź zgodność kąta widzenia, rozmiarów, konturów i cieni z ilustracją przed produkcją większej liczby elementów.
3. Złóż ręcznie jeden kadr 2560 × 1440 z zamkiem, chatami, lasem, tartakiem, drogą i rzeką. Dodaj przesuwanie, zoom, ruch wody, dym oraz przejście tragarza z drewnem. Sprawdź zasłanianie postaci przed i za budynkami.
4. Porównaj panoramę i zbliżenie z wzorcem. Sprawdź przełączanie światów, ograniczenie ruchu i `npm test`. Zapisz wyniki i pokaż użytkownikowi kadry do oceny stylu przed rozbudową gospodarki.

Jeśli sesja kończy się wcześniej, zapisz ostatni działający krok i konkretną kolejną czynność. Pierwsza próbka grafiki wystarczy do oceny, czy warto kontynuować daną techniką.

## Propozycje techniczne do sprawdzenia

- Wypróbować PixiJS dla Królestw, zachowując Three.js w pozostałych światach. Sprawdzić lokalne ładowanie bibliotek i grafik bez internetu, koszt drugiego renderera oraz zwalnianie zasobów po zmianie świata. PixiJS nie jest jeszcze zależnością projektu.
- Oddzielić symulację od rysowania w `megabase/kingdoms/`. Zacząć od kamery, warstw terenu i postaci. Później wydzielić trasy, gospodarkę i obsługę zdarzeń.
- Zachować obecne dane projektów, przełączanie Demo / Na żywo, archiwum i wybór centrum. Ustalić sposób zapisu nowych danych dopiero po próbie symulacji.

## Kolejne etapy i warunki ukończenia

| Etap | Co powinno dać się zaobserwować |
| --- | --- |
| 1. Styl i ruch | Użytkownik akceptuje kadr próbny i wygląd postaci w ruchu. |
| 2. Gospodarka | Można prześledzić drogę drewna z lasu przez tartak do budowy. Tragarz omija przeszkody, a mieszkańcy mają zajęcia także bez nowych zdarzeń. |
| 3. Praca AI | Zdarzenia z prawdziwego projektu tworzą widoczne zadania. Seria zdarzeń nie gubi pracy, powrót z demo zachowuje stan, a bezczynność nie zwiększa licznika. |
| 4. Wiele projektów | Nowy projekt zajmuje miejsce odpowiednie do terenu. Drogi łączą osady, a istniejące projekty zachowują rozpoznawalne położenie. |
| 5. Atmosfera | Pora dnia, pogoda, zwierzęta i opcjonalne dźwięki uzupełniają scenę. Ostrzeżenia pozostają czytelne przy ograniczeniu ruchu. |

### Robocze mapowanie zdarzeń

Obecny [rejestrator](../../megabase/Recorder.pm) zwiększa licznik przy `start`, `build`, `tool-post` i `complete`. Animacje gospodarki nie powinny dopisywać modułów.

| Zdarzenie | Proponowana reakcja |
| --- | --- |
| `start` | Posłaniec przynosi zlecenie. |
| `tool-pre` | Pracownicy wyruszają do pracy. |
| `tool-post` | Materiał trafia do transportu. |
| `build` | Ekipa wykorzystuje dostawę na placu budowy. |
| `complete` | Kończą się dostawy bieżącego zlecenia. |
| `attention` | Posłaniec czeka pod bramą z czerwonym sygnałem do kolejnego zdarzenia projektu. |

Osobne reakcje na testy, odczyty plików i commity wymagają rozszerzenia rejestratora. Nie są potrzebne do prototypu.

## Przekazanie pracy

Po każdej sesji zaktualizuj stan u góry i dodaj wpis poniżej z numerem etapu, zmianami, wynikami sprawdzeń, ścieżkami do kadrów, otwartymi decyzjami i następnym krokiem.

- **Planowanie**. Wybrano ilustrację i zapisano plan. Otwarta decyzja dotyczy techniki przygotowania spójnych sprite'ów. Następny krok to porównanie obecnego demo z próbką chaty, drzewa i tragarza.
