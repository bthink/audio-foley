# AudioFoley

Lokalne dźwięki i opcjonalna scena 3D reagujące na pracę Codexa oraz Claude Code na macOS.

## AI Megabase

1. W Finderze kliknij dwukrotnie [AI Megabase.command](AI%20Megabase.command). Potrzebujesz Node.js 20+ i przeglądarki z WebGL 2. Przy pierwszym uruchomieniu skrypt pobierze brakujące zależności przez npm. Potem ekran działa bez internetu. Kolejne uruchomienie otwiera działający podgląd pod adresem `http://127.0.0.1:47831/`.
2. Przeciągnij okno na wybrany monitor. Wciśnij **F**, żeby włączyć pełny ekran, **R** dla powolnego obrotu i **H**, żeby ukryć przyciski i napisy. Kliknięcie sceny przywraca interfejs.
3. **Miasto**, **Wyspy**, **Miasteczka**, **Las**, **Orbita**, **Kolej**, **Jaskinia** i **Królestwa** pokazują te same dane. Przeglądarka zapamiętuje ostatni wybór w ciasteczku dla `127.0.0.1` na rok.
4. **Demo** pokazuje przykładowe projekty w pamięci przeglądarki. **Na żywo** przywraca Twoje projekty wraz z postępem z czasu demonstracji. Pierwszy projekt tworzy pierwsze zdarzenie po uruchomieniu. Wcześniejsze rozmowy nie są importowane.
5. Kliknij nazwę projektu, aby przybliżyć wieżę, wyspę, miasteczko, drzewo, stację orbitalną, dworzec, kryształy lub królestwo. Przeciągnij scenę, aby ją obrócić. Kółko myszy zmienia zbliżenie, a **0** przywraca panoramę.
6. Zamknij kartę, by zakończyć renderowanie. Serwer uruchomiony dwuklikiem kończy pracę po 30 sekundach bez otwartych podglądów. Do tego czasu zostaw otwarte okno Terminala. Możesz też zakończyć proces klawiszami **Ctrl+C**.

### Królestwa (Kingdoms)

Uruchom `npm run kingdoms` i otwórz [Demo doliny](http://127.0.0.1:47839/?world=kingdoms#demo). To osobny port dla prototypu. Królestwa są też dostępne w menu po uruchomieniu aktualnego serwera przez `npm start`. Jeśli starszy serwer już działa na porcie 47831, będzie korzystał z poprzedniej listy plików do chwili ponownego uruchomienia.

W Królestwach przeciąganie przesuwa mapę, kółko przybliża pod kursorem, **0** przywraca panoramę. **H** ukrywa interfejs. Kliknij etykietę projektu, aby obejrzeć okolicę. Ponowne kliknięcie przywraca panoramę. Obrót dotyczy światów 3D.

[Prototyp wizualny i kadry](docs/kingdoms/README.md) pokazują jedną malowaną osadę. Osiem pierwszych projektów w bieżącym układzie może dostać etykietę na mapie. Wszystkie pozostają w panelu. Ruch mieszkańców, wody i dymu jest ilustracyjny. Działa niezależnie od liczników i zatrzymuje się przy ograniczeniu ruchu. Czerwone ostrzeżenie na etykiecie oznacza oczekiwanie na zgodę. Rozbudowa i produkcja zależne od pracy AI są przewidziane po ocenie wizualnej.

### Jaskinia (Crystal Cave)

Każdy projekt ma własną formację kryształów. Wraz z liczbą modułów rosną kryształy i pojawiają się nowe odłamki. Błysk w kolorze agenta wędruje ku szczytowi. Gdy agent czeka na zgodę, cała formacja świeci na czerwono również przy ograniczonym ruchu.

Po uruchomieniu przez `npm start` możesz otworzyć [demo jaskini](http://127.0.0.1:47831/?world=cave#demo).

### Kolej (Railway Empire)

Każdy projekt dostaje dworzec z zegarem, flagę w kolorze projektu i parowóz z wagonem. Tory łączą nowy dworzec z najbliższą stacją. Pociągi kursują po lokalnych pętlach. Przy 15 modułach pojawia się wiata, przy 50 magazyn, przy 100 drugi tor ze składem towarowym, a przy 250 wieża ciśnień. W miarę postępów oba składy rosną do pięciu wagonów każdy.

Turkusowe światło semafora i reflektora oznacza pracę Codexa, bursztynowe pracę Claude Code. Czerwony semafor oznacza oczekiwanie na zgodę i gaśnie przy kolejnym zdarzeniu projektu. Przy ograniczonym ruchu pociągi stoją, a czerwone światło pozostaje widoczne.

Po uruchomieniu przez `npm start` możesz otworzyć [demo kolei](http://127.0.0.1:47831/?world=railway#demo).

### Orbita

Każdy projekt ma stację o sylwetce zależnej od identyfikatora projektu. Przy 11 modułach pojawiają się panele słoneczne i dok, od 51 przybywają segmenty mieszkalne. Przy 201 modułach rusza pierwszy pierścień, przy 501 powstają hangary, a przy 1501 dochodzi górny pierścień.

Turkusowy dron oznacza pracę Codexa, bursztynowy pracę Claude Code. Fala światła sygnalizuje koniec tury, a czerwone światło na antenie oznacza oczekiwanie na zgodę. Transportowce między stacjami są elementem scenerii.

### Centrum i archiwum

Wybierz **Projekty** w prawym dolnym rogu lub naciśnij **P**. Ustawienia są wspólne dla wszystkich światów i zapisywane lokalnie w `city.json`. Demo ma oddzielne, tymczasowe ustawienia.

- **Największy projekt** zajmuje środek domyślnie. Pozostałe są rozmieszczane według malejącej liczby modułów. Przy remisie pierwszeństwo ma wcześniejszy projekt.
- **Chronologicznie** ustawia projekty według pierwszej aktywności.
- **Przypnij projekt** pozwala wybrać stałe centrum. Pozostałe projekty są rozmieszczane według wielkości.

Układ jest ustalany przy otwarciu widoku i zmianie ustawień. Nowe projekty dochodzą na końcu. **Przelicz układ teraz** uwzględnia najnowsze liczniki. **Archiwizuj** ukrywa projekt we wszystkich światach. Moduły nadal przybywają. **Przywróć** pokazuje projekt z całym postępem. Archiwizacja przypiętego projektu przywraca domyślny wybór centrum.

### Jak rosną projekty

Lista `megabaseRoots` w [config.json](config.json) łączy pracę w wybranym katalogu i wszystkich jego podkatalogach w jeden projekt. Codex i Claude Code przypisują zdarzenia z `Bf-vault/96_ClaudeMemory` oraz z każdego nowego podkatalogu na dowolnej głębokości do `Bf-vault`. Reguła ma pierwszeństwo przed Git, także wewnątrz zagnieżdżonego repozytorium.

Podaj pełne ścieżki lub użyj prefiksu `~/`. Dopasowanie obejmuje całe segmenty ścieżki, więc `Bf-vault-kopia` i katalog `Bf-vault` w innym miejscu pozostają osobne. Przy kilku pasujących wpisach wygrywa najgłębszy katalog. Pusta lista `[]` wyłącza grupowanie według listy. Zmiany dotyczą kolejnych zdarzeń. Dawne liczniki wymagają osobnego scalenia po sprawdzeniu skrótów obu ścieżek, ponieważ same nazwy mogą się powtarzać.

Poza wskazanymi katalogami wszystkie worktree i podkatalogi repozytorium Git kierują nowe zdarzenia do głównego katalogu repozytorium. GitHub i sieć nie są potrzebne. Poza repozytorium lub gdy Git nie rozpozna katalogu, identyfikatorem pozostaje skrót ścieżki `cwd`.

Projekty dostają stałe akcenty z palety sześciu kolorów według kolejności pierwszej aktywności. Impuls i nazwa agenta w stopce są turkusowe dla Codexa i bursztynowe dla Claude Code. Prompt, zakończone wywołanie narzędzia (w tym edycja) i koniec tury dodają po jednym module. Rozpoczęcie pracy narzędzia wysyła impuls. Prośba o zgodę zapala czerwone światło. Licznik mierzy zdarzenia, także zakończone błędem.

Początkowo wokół głównej wieży przybywa budynków. Wysokość rośnie logarytmicznie, więc z czasem wiele modułów składa się na jedno piętro. Przy szybkich seriach scena łączy animacje, zachowując pełną liczbę modułów.

W **Mieście** i **Lesie** pierwszy dodatkowy obiekt pojawia się przy 12 modułach. Każde podwojenie licznika daje trzy kolejne etapy. W Mieście na narożnikach platformy rosną cztery wieże. Po każdym piętrze powstają cztery odcinki kładki, aż do pięciu poziomów (40 etapów). W Lesie wokół drzewa powstaje do 12 domków. Najpierw pojawia się pomost na palach połączony z poprzednim, potem domek, a na końcu świecący kryształ na dachu (36 etapów).

W Miasteczkach każdy projekt ma własne nabrzeże. Wraz z liczbą modułów przybywa kamienic i rośnie wieża. Od 72 modułów każde podwojenie licznika daje sześć dodatkowych pięter. Rusztowanie wskazuje, który budynek urośnie jako następny. Po pięciu pełnych rundach każdy z 13 budynków ma pięć dodatkowych pięter, a rusztowanie znika. Flaga w kolorze projektu na chwilę przyjmuje kolor aktywnego agenta, a przy prośbie o zgodę zmienia się na czerwoną. Kliknięcie nazwy przybliża miejscowość.

W Archipelago domki, wiatrak i zamek powstają na głównej wyspie do 220 modułów. Budynki zachowują swój rozmiar. Przy 25, 75, 150, 240, 286 i 340 modułach do wyspy dołączają kolejne połacie lądu. Od 404 modułów powstają wysepki połączone mostami. Wśród osad są sady, stawy, pola, lasy i latarnie.

Każda nowa osada na Wyspach zyskuje warsztat z kominem i wieżę strażniczą z flagą przed pojawieniem się kolejnej osady. Pierwszy warsztat powstaje przy 40 modułach, a wieża przy 55.

Od 240 modułów każde podwojenie licznika daje cztery nowe osady. Przy 1000 modułów jest ich 12, przy 10 000 jest ich 25, a przy 100 000 jest ich 38. Układ wynika z identyfikatora projektu i liczby modułów, więc istniejące projekty od razu pokazują cały osiągnięty etap.

Flaga i sterowiec mają kolor projektu. Dym nad flagą sygnalizuje aktywność agenta, a czerwony dym oznacza prośbę o zgodę.

W świecie **Las** (Eternal Forest) każdy projekt ma własne drzewo. Identyfikator projektu określa kształt i odcień drzewa. Przy kolejnych etapach wzrostu pień grubieje, korzenie sięgają dalej, a korona zyskuje gałęzie, liście i kwiaty. Podwojenie liczby modułów w dużym projekcie daje około trzech etapów wzrostu.

Podczas pracy agenta światło biegnie od korzeni do korony. Czerwone świetliki oznaczają prośbę o zgodę i wracają do zwykłego koloru po kolejnym zdarzeniu tego projektu. Po ponownym otwarciu widoku aplikacja odtwarza ostrzeżenia z ostatnich 64 zdarzeń. Przy ograniczonym ruchu świetliki zachowują kolor, a animacje lasu zatrzymują się.

### Dane i tryby pracy

Pierwsze uruchomienie tworzy prywatny katalog `~/.audio-foley/megabase`. Od tej chwili hooki aktualizują `city.json`, nawet kiedy podgląd jest zamknięty. Zapis zawiera nazwę katalogu, skrót ścieżki, kolejność i liczniki projektów, ostatniego agenta oraz maksymalnie 64 ostatnie zdarzenia z czasem i typem. Treść promptów, polecenia, wyniki narzędzi, kod i pełne ścieżki pozostają poza zapisem. Serwer nasłuchuje na `127.0.0.1` i udostępnia podgląd lokalnym procesom.

| Tryb | `megabase` | `muted` |
| --- | --- | --- |
| Dźwięk i obraz | `true` | `false` |
| Tylko obraz | `true` | `true` |
| Tylko dźwięk bez zapisu postępu | `false` | `false` |

Opcje w [config.json](config.json) działają od następnego zdarzenia. Wyłączenie zapisu zachowuje dotychczasowe miasto. Jeżeli plik jest uszkodzony, wyłącz zapis, przenieś `city.json` w bezpieczne miejsce i ponownie włącz zapis. Kolejne zdarzenie rozpocznie nowe miasto.

### Integracje i rozwój

Codex używa opisanego niżej `codex-hook.pl`. W Claude Code odpowiednie hooki wywołują bezpośrednio `/pełna/ścieżka/play.sh` z argumentem z tabeli dźwięków. Przekazują JSON przez standardowe wejście. Dla `PostToolUse` kieruj `Edit` i `Write` do `build`, a pozostałe wywołania do `tool-post`. Zwykła rozmowa na stronie ChatGPT nie wywołuje tych lokalnych hooków.

Do pracy z kodem użyj `npm ci`, potem `npm start` i otwórz [podgląd](http://127.0.0.1:47831/) lub [demo](http://127.0.0.1:47831/#demo). W tym trybie serwer działa do **Ctrl+C**. `npm test` sprawdza hooki i lokalny strumień zdarzeń w katalogach tymczasowych bez odtwarzania dźwięku.

## Odsłuch

Z katalogu repozytorium uruchom `./play.sh start`, aby odsłuchać wspólną próbkę z bieżącą głośnością. Poniższe polecenie odtwarza próbki przypisane do poszczególnych zdarzeń przy wyłączonym `soundOverride`.

```sh
for sample in start build-add build-modify build-remove attention complete; do
  /usr/bin/afplay -v 0.15 "sounds/$sample.wav"
  sleep 0.4
done
```

| Zdarzenie | Próbka | Długość |
| --- | --- | --- |
| Start | `start.wav` - aktywacja mechanizmu | 150 ms |
| Dodanie pliku | `build-add.wav` - mocne osadzenie elementu | 110 ms |
| Modyfikacja pliku | `build-modify.wav` - krótki, suchy stuk | 85 ms |
| Usunięcie pliku | `build-remove.wav` - głuche zwolnienie zatrzasku | 125 ms |
| Decyzja | `attention.wav` - podwójne kliknięcie | 200 ms |
| Koniec | `complete.wav` - domknięcie mechanizmu | 300 ms |

Skrypt korzysta z systemowych `afplay` i Perla dostępnych na macOS.

## Ustawienia

[config.json](config.json) jest odczytywany przy każdym wywołaniu. Zapis pliku wystarczy do zmiany ustawień.

```json
{
  "volumePercent": 15,
  "buildCooldownMs": 500,
  "buildVariants": ["build-01.wav", "build-02.wav", "build-03.wav"],
  "soundOverride": "start.wav",
  "enabledEvents": ["start", "build", "tool-pre", "tool-post", "complete"],
  "megabase": true,
  "megabaseRoots": ["~/Library/Mobile Documents/iCloud~md~obsidian/Documents/Bf-vault"],
  "muted": false
}
```

- `volumePercent` przyjmuje liczby całkowite od 0 do 100. Wartość 0 lub `muted: true` wycisza wszystkie zdarzenia.
- `buildCooldownMs` obejmuje wszystkie trzy operacje `build`. Przy 500 ms kolejne zdarzenia w tym oknie są pomijane, ze wspólnym limitem dla sesji tego samego użytkownika macOS. Wartość 0 wyłącza limit.
- `soundOverride` wybiera jeden plik WAV z katalogu `sounds/` dla wszystkich aktywnych zdarzeń. Obecne `start.wav` zawiera `build-small` z Factorio.
- Bez `soundOverride` polecenie `./play.sh build` bez podania operacji losuje próbkę z puli `buildVariants`.

## Codex na macOS

1. Użyj [codex-hooks.json](codex-hooks.json) jako szablonu. Zamień `/PATH/TO/AGENT-FOLEY` w poleceniach na bezwzględną ścieżkę tego repozytorium. Zapisz plik jako `~/.codex/hooks.json` lub dodaj wpisy z szablonu do istniejących list w obiekcie `hooks`. Taka konfiguracja obejmuje lokalne projekty w aplikacji.
2. Otwórz w aplikacji **Settings > Hooks** i przejrzyj oraz zatwierdź hooki wskazujące na `codex-hook.pl`. Jeśli aplikacja nie widzi jeszcze zmian, otwórz nowy lokalny wątek.
3. Na pierwszą próbę poproś Codexa o utworzenie pliku w katalogu testowym przez `apply_patch`, a w kolejnych turach o jego edycję i usunięcie. Usuń `soundOverride`, jeśli chcesz usłyszeć osobne próbki dla tych operacji.

| Hook | Kiedy gra |
| --- | --- |
| `UserPromptSubmit` | `start` przy wysłaniu promptu |
| `PreToolUse` | `tool-pre` przed wywołaniem narzędzia |
| `PostToolUse` | `tool-post` po wywołaniu narzędzia lub `build` po udanej zmianie pliku przez `apply_patch` |
| `PermissionRequest` | `attention` przy prośbie Codexa o zatwierdzenie operacji |
| `Stop` | `complete` na końcu tury agenta |

W mieszanym patchu pierwszeństwo ma dodanie, potem usunięcie, a następnie modyfikacja.

Polecenia powłoki odtwarzają sygnały narzędzi. Rozróżnienie operacji na plikach dotyczy zmian przez `apply_patch`. Zdarzenie `Stop` sygnalizuje koniec tury, także w zadaniach rozłożonych na kilka tur. Hooki działają w tle, a dane wejściowe przetwarzają w pamięci. Mechanizm ograniczający częstotliwość dźwięków zapisuje znacznik czasu w katalogu tymczasowym. Opcjonalny zapis miasta działa niezależnie od limitu. [Dokumentacja hooków Codexa](https://learn.chatgpt.com/docs/hooks)

## Przebieg eksperymentu

| Dzień | Ustawienie | Co sprawdzić |
| --- | --- | --- |
| 1 | `["build"]` | Czy odgłos zapisu pomaga śledzić postęp? |
| 2 | `["start", "build", "complete"]` | Czy rozpoznajesz początek i koniec tury bez patrzenia na ekran? |
| 3 | `["start", "build", "attention", "complete"]` | Czy podwójne kliknięcie pomaga zauważyć prośbę o zatwierdzenie? |
| 4 | Te same zdarzenia, kilka agentów równolegle | Czy sygnały nadal pomagają przy większej liczbie zdarzeń? |
| 5 | Wybrane ustawienia, normalny dzień pracy | Czy po kilku godzinach pojawia się chęć ściszenia lub wyłączenia dźwięków? |
| 6 | `muted: true` | Czy bez dźwięków trudniej śledzić pracę lub czegoś brakuje? |

Po pierwszej godzinie i na koniec dnia zanotuj satysfakcję, łatwość śledzenia i irytację w skali 1-5. Dopisz, które zdarzenia udało się rozpoznać bez patrzenia, czy pojawiła się potrzeba wyciszenia i co zauważyłeś po wyłączeniu dźwięków. Jeżeli zmieniasz wariant albo głośność, zapisz zmianę obok oceny.

Po wyciszeniu porównaj możliwie podobne sesje z dni 5 i 6. Wynik przemawia za dalszą pracą, jeśli dźwięki pozostają rozpoznawalne i wygodne przez kilka godzin, poprawiają satysfakcję lub orientację w pracy agenta i odczuwasz ich brak po wyłączeniu.
