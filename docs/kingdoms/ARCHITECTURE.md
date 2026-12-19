# Granice systemu

## Istniejący przepływ

Hooki → play.sh → Recorder.pm → prywatny city.json → server.js na loopback → EventSource /events → app.js → panorama z projects.js → widok. Rejestrator pod blokadą aktualizuje atomowo seq, projects, center i ostatnie 64 zdarzenia. Projekt zawiera nazwę, first, modules, source i opcjonalnie archived. Zdarzenie zawiera seq, at (ms), project, source i kind. Demo tworzy osobny stan w pamięci, bez seq. Na żywo odbiera migawki także w trakcie Demo. app.js dopuszcza do bieżących impulsów nowe zdarzenia młodsze niż 3 s. Panel zarządza centrum, archiwum i kolejnością niezależnie od widoku.

Stary eksperyment ff7eeef łączył dystrykty Three.js, animacje i modele wzrostu. [Kadr porównawczy](screenshots/legacy.png). Pozostałe światy zachowują mechanikę city.js.

## Kontrakt przyjęty na GATE 1

- app.js wybiera jeden aktywny widok. Wywołuje update(entries, events, replace, recent) z uporządkowanymi elementami {id, project, index}, impulsami, flagą przebudowy i widoczną historią. Widok tylko odczytuje te dane. reset przywraca panoramę. setActive wstrzymuje nieużywaną pętlę. Obrót dotyczy 3D.
- Canvas 2D z lokalnymi atlasami WebP. Kamera podaje left, top w jednostkach mapy i scale w pikselach CSS na jednostkę. Ekran = (świat - początek) × scale. DPR dotyczy wyłącznie bufora. Świat 2560 × 1440 wypełnia okno, w wąskim widoku można przesuwać kadr. Stały kąt i zoom wokół wskaźnika.
- Teren z drogami i brzegiem → ruch wody → cienie kontaktowe i rysunki porządkowane względem stóp lub fundamentu → lokalne efekty i nakładki DOM. Atlas przechowuje wycinki pikseli, mapa położenie, rozmiar i kotwice. Ruch ilustracyjny wynika z czasu widocznej animacji. Nie zapisuje postępu.
- Serwer dopuszcza jawne nazwy modułów i grafik. Bez CDN. Ładowanie na pierwsze wejście, jedna instancja na typ widoku, ograniczenie liczby pikseli i częstotliwości. Zatrzymanie czasu po ukryciu, przy ograniczeniu ruchu odświeżanie na żądanie. Błąd zasobu ma dawać komunikat i możliwość zmiany świata.

## Projekt po akceptacji, do weryfikacji

Dopiero po GATE 1 model symulacji bez DOM wykonuje stałe kroki. Mieszkaniec ma id, pozycję, profesję, stan, cel, trasę, zadanie i klucz animacji. Graf przejść i przeszkody wynikają z mapy. Stan magazynów, rezerwacje i transport należą do symulacji. Renderer odczytuje pozycje i fazy pracy. Zlecenia autonomiczne mają własne pochodzenie i nigdy nie wywołują hooków.

| kind | Wpływ na modules dziś | Planowana reakcja |
| --- | ---: | --- |
| start | 1 | Zlecenie i posłaniec |
| tool-pre | 0 | Przydział mieszkańca |
| tool-post | 1 | Zakończenie operacji i transport |
| build | 1 | Dostawa do budowy, widoczny etap konstrukcji |
| complete | 1 | Domknięcie zlecenia i powrót posłańca |
| attention | 0 | Natychmiastowy sygnał do następnego zdarzenia projektu |

Propozycja dla fazy 5. Oddzielić przyjmowanie migawek od filtra 3 s. Deduplikować po seq w sesji zapisu, rozdzielać kolejki według projektu i źródła, scalać kolejne podobne operacje w krótkim oknie zachowując ilość. Limitować liczbę obrazowanych paczek, rozdzielać pracę rotacyjnie. Nie scalać przez granice start, complete i attention. Przy luce >64 nie odtwarzać fikcyjnej historii. Uzgodnić sumy z modules i wznowić od ostatniego znanego stanu. Przy spadku seq odtworzyć bazę. Demo ma oddzielną kolejkę bez zapisu. Brak identyfikatora konkretnego agenta ogranicza rozróżnianie dwóch sesji tego samego źródła.

Rozważyć wersjonowany zapis pomocniczy po id projektu i seq, z atomowym odczytem i migracją oraz jednym właścicielem zapisu dla wielu okien. Bez modyfikacji formatu city.json na tym etapie. Po długiej przerwie ograniczyć nadrabianie czasu, odtworzyć stan zleceń i wrócić do rytmu dnia. Decyzja o trwałości wymaga testów fazy 5.

## Zintegrowane moduły

[Widok](../../megabase/kingdoms/index.js) dekoduje osiem lokalnych WebP, ogranicza bufor do ok. 4,2 mln pikseli i częstotliwość animacji do ok. 30 Hz. Na wyjściu zwalnia bufor, zachowuje jeden zestaw obrazów. [Kamera](../../megabase/kingdoms/camera.js) operuje w 2560 × 1440. [Scena](../../megabase/kingdoms/valley.js) pracuje w pomocniczym układzie 1672 × 941, z osobnymi współczynnikami obu osi. Rysunki i [przechodnie](../../megabase/kingdoms/walkers.js) współdzielą kontrakt {x, y, draw(ctx, images, seconds)}. Stabilne sortowanie po y poprzedza ponowne rysowanie przedniej poręczy przez [warstwę rzeki](../../megabase/kingdoms/water.js). Dane tras nie odwołują się do DOM. Przejście do innego świata wyłącza pętlę nieaktywnego widoku. W tej wersji nie ma dodatkowego zapisu.
