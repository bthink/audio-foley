# Rejestr decyzji

| ID | Wybór i powód | Alternatywa i konsekwencje |
| --- | --- | --- |
| D01 | Właściciel odrzucił estetykę ff7eeef. Punktem odniesienia jest reference.png i ręcznie ułożona dolina | Dalsze modelowanie brył utrwalałoby odrzucony wygląd. Stary kadr zachowujemy do porównań |
| D02 | Canvas 2D do próby kilkudziesięciu sprite'ów. Stała perspektywa, lokalne WebP, brak dodatkowej instalacji | PixiJS daje grupowanie rysowania za koszt zależności i obsługi GPU. Płaskie quady Three wymagają osobnej konfiguracji kamery, alfa i kolorów. Ponowić ocenę po profilu przy większej populacji |
| D03 | Osobny canvas i jedna aktywna pętla. 3D tworzone na żądanie | Jeden canvas nie zmienia typu kontekstu. Koszt pamięci dwóch widoków trzeba mierzyć po przełączaniu |
| D04 | Najpierw jedna dolina i pętle ilustracyjne. Liczniki i panel pozostają wspólne | Rozwój gospodarczy i mapa wielu projektów przed oceną wyglądu zwiększyłyby koszt zmian. GATE 1 nie zatwierdza mechaniki |
| D05 | Osobny skrypt npm run kingdoms pod adresem 127.0.0.1 na porcie 47839 | Działający proces na domyślnym porcie może mieć poprzednią listę tras. Pozostawiono go bez zmian |
| D06 | Wspólny teren, osobne budynki, drzewa przy drodze, postacie i efekty. Osiem ręcznych punktów etykiet w kolejności panelu | Pełna mapa i oddzielne obiekty całego lasu wymagają dalszych faz. Na razie panel obejmuje również projekty bez punktów |
