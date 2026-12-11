# Agent Foley

Tygodniowy eksperyment z krótkimi dźwiękami podczas lokalnej pracy z Codexem na macOS. Sprawdzamy, czy łatwiej śledzić agenta bez patrzenia na ekran, czy praca daje więcej satysfakcji i czy dźwięki są wciąż przyjemne po kilku godzinach.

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

Polecenia powłoki odtwarzają sygnały narzędzi. Rozróżnienie operacji na plikach dotyczy zmian przez `apply_patch`. Zdarzenie `Stop` sygnalizuje koniec tury, także w zadaniach rozłożonych na kilka tur. Hooki działają w tle, a dane wejściowe przetwarzają w pamięci. Skrypt zapisuje w katalogu tymczasowym jedynie znacznik czasu ostatniego dźwięku budowania. [Dokumentacja hooków Codexa](https://learn.chatgpt.com/docs/hooks)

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
