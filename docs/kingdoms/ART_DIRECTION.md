# Królestwa - kierunek artystyczny 2D

KNG-002 · [Ilustracja odniesienia](reference.png) · [Plan prototypu](README.md)

W panoramie wzrok powinien przejść od błękitnych wież przez ciepłe dachy na drogę do pracy. Po zbliżeniu można śledzić jednego człowieka i odróżnić drewno na jego ramieniu od worka zboża. Projektujemy własny układ doliny i własne sylwetki. Ilustracja służy do porównań proporcji, kolorów i sposobu malowania.

## Co widać we wzorcu

- **Warsztat.** Baśniowa, ręcznie malowana miniatura RTS. Mocny, barwny obrys zamyka bryłę, cień pod okapem oddziela dach od ścian. W środku plamy koloru widać drobniejsze pociągnięcia, spoiny i refleksy. Krawędzie są ostre, miejscami nieregularne. Detal układa się zgodnie z formą przedmiotu.
- **Widok.** Brak nieba i linii horyzontu. Widać połacie dachów, front i bok domów oraz górne powierzchnie pieńków. Piony wież i kominów pozostają pionowe. Kalenice biegną w różnych kierunkach, domy zwracają wejścia ku drogom. Z tyłu osady ludzie są nieco mniejsi.
- **Gęstość.** Kilka domów otacza wolny plac. Ogródki, kwiaty i płoty wypełniają szczeliny przy ścianach. Bruk na środku ma niski kontrast. Na skraju lasu stosy kłód, pieńki i wiata tworzą jedną grupę. Rzeka z progami przecina kadr, a mosty wyjaśniają przebieg tras.
- **Światło.** Jasne, słoneczne. Najjaśniejsze są krawędzie zwrócone ku górze, białe rozbryzgi i jasny kamień. Najgłębsze cienie skupiają się pod koronami, w wejściach i przy styku z ziemią. Ilustracja miejscami upraszcza kierunek światła dla czytelności.

## Skala i kąt w prototypie

Wymiary poniżej dotyczą **widocznego rysunku**, bez przezroczystych marginesów, dymu i cienia. Odczyty orientacyjne z oryginału 1774 × 887 px. Punktem odniesienia jest kupiec na lewo od fontanny (około x = 620, y = 463) oraz dom poniżej rynku (x = 660, y = 560). Początek układu jest w lewym górnym rogu.

| Element | Wzorzec w px | Propozycja dla 2560 × 1440 w px |
| --- | ---: | ---: |
| Dorosły od podeszwy do czapki, bez ładunku | 46-54 | 66-78 |
| Chata z okapem i kominem, szer. × wys. | 130-155 × 120-150 | 190-225 × 175-215 |
| Zamek z murami i flagami, bez schodów | ok. 435 × 305 | ok. 630 × 440 |

Przelicznik szerokości wynosi 1,44. Daje to 2560 × 1280 px. Pozostałe 160 px można przeznaczyć na dalszy plan i pierwszy plan bez rozciągania pionów. W roboczej skali **H = 72 px** chata ma ok. 2,7-3,1 H szerokości i 2,4-3 H wysokości. Przy zmianie skali całej sceny zachować te relacje w obrębie tego samego planu.

Proponowana kamera jest stała, około 25-30° nad poziomem gruntu. To przybliżenie dla rysownika. Przy próbie z okrągłym pieńkiem wysokość elipsy cięcia powinna wynosić ok. 45-50% jej szerokości. Sprawdzić tę samą relację na studni i beczce. Nie obracać gotowych sprite'ów na płaszczyźnie ekranu. Drugi kierunek chaty wymaga osobnego rysunku.

## Paleta robocza

Przybliżone mediany kanałów RGB z wybranych zakresów barw w lokalnych fragmentach ilustracji. To punkty odniesienia do malowania półtonów i świateł. Najjaśniejszą żółć zostawić na pojedyncze akcenty.

| Zastosowanie | Próbki od ciemnej do jasnej | Jak rozłożyć kolor |
| --- | --- | --- |
| Kontur, drewno | `#2C0D06` `#BA6928` `#FBB657` | Belki ciemne przy łączeniach, złota krawędź na górze, słoje na końcach kłód |
| Zamek | `#235BCC` `#997463` `#FCEBB7` | Kobalt na dachach, ciepły cień i kremowe lico kamienia |
| Chata i droga | `#E05A26` `#FD9B50` `#E9B888` | Ceglaste dachówki, morelowe grzbiety, piaskowy trakt |
| Korony i podszyt | `#091D0C` `#526D0B` `#E6DB02` | Głęboka zieleń w środku, oliwkowe kępy, żółte czubki |
| Nurt i piana | `#044640` `#02898F` `#E6F6FC` | Ciemna woda pod mostem, turkus pośrodku, biel na progach |
| Zboże i chorągwie | `#FDB513` | Duże złote pole i małe powtórzenia przy wieżach |

## Wspólne zasady rysowania

1. **Sylwetka przed fakturą.** Na próbce 1:1 zacząć od 2-3 px ciemnego obrysu od strony cienia i 1-2 px od strony światła. Linie wewnętrzne cieńsze, miejscami przerwane. Zamiast jednolitej czerni użyć brązu przy drewnie, ciemnej zieleni przy liściach i granatu przy kobalcie.
2. **Jedno słońce.** Dla prototypu wybrać światło z lewej góry ekranu. Krótki cień pada w prawo i lekko w dół. Pod stopami, przy fundamentach i korzeniach dodać wąski, mocniejszy cień kontaktowy. Cień rzucany trzymać oddzielnie od bryły, żeby uniknąć podwójnego przyciemnienia i obwódek.
3. **Materiały.** Malować dachówki w zachodzących na siebie rzędach, na kilku sztukach zaznaczyć odprysk. Kamienie różnicować szerokością, światło łapać tylko na części spoin. Na drodze zagęścić kamyki przy brzegach, środek pozostawić spokojny. Przy tartaku odsłonić przekroje kłód, kozły i piłę, żeby funkcję było widać bez podpisu.
4. **Roślinność.** Zbudować koronę z kilku zachodzących na siebie mas o nierównej linii brzegowej. Zostawić prześwity przy konarach. U podstawy ciemne paprocie, przy nasłonecznionym brzegu trawy i małe grupy kwiatów. Zmieniać pokrój drzew, wysokość i odstępy. Unikać identycznych koron ustawionych w rzędzie.
5. **Człowiek.** Powiększyć głowę z czapką do ok. ¼ H. Wyodrębnić rękawy, dłonie i buty. Tragarz niesie wiązkę z wystającymi końcami i jasnymi krążkami cięcia. Zachować widoczną twarz i odstęp między nogami w wykroku. Na drodze zostawić wokół sylwetki spokojne tło.

## Warstwy i ruch - propozycje do próby

Pojedynczy obraz nie określa tempa animacji. Poniższe wartości służą pierwszemu testowi w ruchu.

- Oddzielić grunt i drogi, nurt, brzegi, cienie, obiekty i efekty. Most ma pomost pod stopami oraz przednią barierkę nad postacią. O kolejności rysowania decyduje punkt przy stopach, pniu lub przedniej krawędzi fundamentu. Rozdzielić elementy, które częściowo zasłaniają trasę.
- Zacząć od 8 faz chodu na pełny cykl 0,7-0,9 s. Dopasować przesuw do kroku tak, by oparta stopa pozostawała w miejscu. Ładunek porusza się razem z ramieniem, z odchyleniem o 1-2 px. Z przodu domu tragarz zasłania ścianę, z tyłu znika za nią wraz z drewnem.
- Przesuwać krótkie refleksy wzdłuż nurtu. Pianę odnawiać przy kamieniach i progach. Dym rozszerza się i zanika w 2-4 s. W koronach poruszać sporadycznie tylko końcówkami gałązek, z różnymi fazami. Przy ograniczonym ruchu wyłączyć dekoracyjne pętle, zachować czytelny stan zadania.

## Odbiór próbki

| Kontrola | Warunek przejścia |
| --- | --- |
| Chata, drzewo, tragarz na jednej ścieżce w skali 1:1 | Zmierzone H i bryła chaty zachowują proporcje. Stopy, korzenie i próg spoczywają na gruncie. Światło i skrót powierzchni są zgodne. |
| Panorama pomniejszona do 1280 × 720 | Bez etykiet można wskazać zamek, domy, tartak, las i prześledzić drogę do przeprawy. Kontury postaci nie giną w bruku. |
| Zbliżenie 200% na jasnym i ciemnym tle | Można odróżnić wiązkę drewna od worka. Brak jasnego obrzeża, prostokąta tła, uciętego dymu i szwów przy brzegu. |
| Pełne przejście przed domem i za nim | Nie wystaje sam ładunek, nie przeskakuje cień, ruch stóp jest zgodny z przesuwem. Powtórzyć z ograniczeniem ruchu. |

**Powody do odrzucenia przed dalszą produkcją:** plastikowy połysk i geometryczne bryły z odrzuconej wersji 3D, okrągłe wyspy pod osadami, wyraźna siatka powtarzanych kafli, rozmyte kontury, jednolity szum na wszystkich materiałach, różne kąty widzenia w jednej grupie, mieszkańcy lub ich cienie wmalowani w tło. Do oceny zachować panoramę, zbliżenie i ten sam fragment w ruchu.
