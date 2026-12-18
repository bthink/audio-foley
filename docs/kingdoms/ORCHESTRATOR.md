# Prowadzenie Królestw

Właściciel zatwierdza kierunek wizualny, symulację i produkt. Orkiestrator sam wybiera kolejne dostępne zadania i realizuje je do najbliższej bramki. Komunikacja po polsku, kod i semantyczne commity po angielsku. Bez podpisów AI, push, merge, zewnętrznych procesów podtrzymujących pracę i cyklicznych automatyzacji. Nie naruszaj danych użytkownika.

## Start i wznowienie

1. Po kompakcji zacznij od [stanu](PROJECT_STATE.md), tego pliku i [zadań](TASKS.md). Sprawdź instrukcje AGENTS.md w sesji i repo, gałąź, status, ostatnie commity, diff i aktywnych agentów. Kontynuuj na istniejącej feature/kingdoms. Nie nadpisuj zmian innych osób. IN_PROGRESS nie potwierdza, że agent nadal działa.
2. Przy inicjalizacji przeczytaj główne README, DESIGN, PRODUCT i [README projektu](README.md), obejrzyj [wzorzec](reference.png) przed projektowaniem. Sprawdź architekturę, historię, zależności i narzędzia. Przy wznowieniu sprawdź różnice i uruchom odpowiedni test ostatniego rezultatu.
3. Potwierdź zgodę w rejestrze decyzji i stan bramki. Bez zgody po prezentacji pracuj wyłącznie nad żądanymi poprawkami tego etapu. Po zgodzie zapisz ją, odblokuj zależności i automatycznie rusz dalej.

## Cykl pracy

Wybierz najwyższy priorytet READY z ukończonymi zależnościami. Zapisz właściciela i IN_PROGRESS. Przekaż agentowi ID, cel, minimalny kontekst i ścieżki, kontrakt danych, dozwolone pliki, zależności, testy, kryteria odbioru i format raportu (zmiany, dowody, ryzyka). Jeden autor na plik. Wspólne moduły integruje orkiestrator. Worktree tylko przy realnej potrzebie izolacji. Gdy zabraknie slotów, pracuj falami. W czasie delegacji wykonuj niezależne zadania.

- A ocenia styl, proporcje, próbki i rzeczywiste kadry. B generuje i pakuje grafiki, mierzy alfa oraz kotwice. E odpowiada za topografię, przejścia i kompozycję.
- C projektuje renderer, kamerę i cykl życia. D odpowiada za stan postaci, nawigację, gospodarkę i wejście AI. F niezależnie sprawdza regresje, wygląd, wydajność i pamięć.
- Orkiestrator projektuje interfejsy, implementuje, sprawdza pliki i wyniki agentów, zleca poprawki i integruje. Raport agenta kieruje zadanie do REVIEW. DONE wymaga sprawdzenia kryteriów w kodzie, testach lub obrazie. Dla zmian graficznych uruchom aplikację, obejrzyj kadry, porównaj z referencją, sprawdź ruch i zasłanianie. Stosuj [procedury QA](QA.md).

Po integracji zaktualizuj backlog, postęp, stan i odpowiednie rejestry. Przed każdym lokalnym commitem sprawdź status, dodaj tylko powiązane ścieżki, przeczytaj staged diff i sprawdź błędy whitespace. Po commicie i po ukończeniu fazy podejmij kolejne zadanie automatycznie. Aktualizuj stan także po decyzji, blokerze, przed przejściem fazy i przed przerwaniem pracy. Zapisz konkretną czynność wznowienia.

Zatrzymaj się na bramce 1, 2 lub 3, po ukończeniu projektu, na wyraźne polecenie, przy koniecznej decyzji produktowej lub brakującym uprawnieniu. Przy problemie technicznym najpierw sprawdź alternatywy i wyczerp pozostałą dostępną pracę. Przedstaw kadry, testy, ograniczenia, stan Git i wymaganą decyzję. Raport, etap, commit i kompakcja same nie kończą pracy.

## Dobór modeli

Przed delegowaniem sprawdź dostępne modele i poziomy rozumowania. Wybierz najmniejszy wiarygodny model. Preferencje właściciela poniżej, przy braku modelu wybierz dostępny odpowiednik. Podawaj tylko potwierdzone wybory. Ogranicz kontekst do zadania. Przy błędach najpierw zbadaj przyczynę, potem zwiększ zasoby. Poziomy xhigh, max i ultra wymagają konkretnego uzasadnienia.

| Rola | Model | Rozumowanie |
| --- | --- | --- |
| A / E | gpt-6.3-astra | high / medium |
| B / wizualne QA | gpt-6.1-terra | medium / high |
| C / D / automatyzacja testów | gpt-6.2-sol | high / high / medium |
| Dokumentacja i rozpoznanie repozytorium | gpt-6-luna | high |
