---
name: AI Megabase
description: Panorama projektów w AudioFoley
colors:
  cyan: "#66f6ff"
  amber: "#ffae67"
  online: "#65ffc8"
  night: "#05101d"
  panel: "#071323ed"
  border: "#35495d"
  selected: "#20394c"
  hover: "#29455e"
  beacon: "#061423e0"
  text: "#eefaff"
  activity: "#c4d6e5"
  icon: "#c0d0e0"
  white: "#ffffff"
typography:
  title: { fontFamily: "Space, sans-serif", fontSize: "23px", fontWeight: 650, letterSpacing: "-0.035em" }
  project: { fontFamily: "Space, sans-serif", fontSize: "20px", fontWeight: 600 }
  activity: { fontFamily: "Space, sans-serif", fontSize: "15px", fontWeight: 400 }
  mode: { fontFamily: "Space, sans-serif", fontSize: "14px", fontWeight: 550 }
  label: { fontFamily: "Space, sans-serif", fontSize: "13px", fontWeight: 500 }
rounded:
  label: "4px"
  button: "8px"
  panel: "11px"
spacing:
  pad: "clamp(18px, 3vw, 52px)"
  inset: "3px"
  gap: "12px"
components:
  switch:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    padding: "{spacing.inset}"
  mode:
    typography: "{typography.mode}"
    textColor: "{colors.icon}"
    rounded: "{rounded.button}"
    padding: "0 16px"
    height: "40px"
  mode-selected:
    backgroundColor: "{colors.selected}"
    textColor: "{colors.white}"
  mode-hover:
    backgroundColor: "{colors.hover}"
    textColor: "{colors.white}"
  fullscreen:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    size: "46px"
  tools:
    backgroundColor: "{colors.panel}"
    rounded: "{rounded.panel}"
    padding: "{spacing.inset}"
  label:
    backgroundColor: "{colors.beacon}"
    typography: "{typography.label}"
    rounded: "{rounded.label}"
    padding: "4px 9px"
  activity:
    typography: "{typography.activity}"
    textColor: "{colors.activity}"
---

# Design System: AI Megabase

## Overview

**Przemysłowe miasto o zmierzchu**

Z góry widać całe miasto. Każdy projekt ma własną dzielnicę, a kolejne moduły zmieniają jej sylwetkę. Błysk przy montażu przyciąga wzrok do miejsca, w którym trwa praca.

Po wygaśnięciu błysku zostaje podświetlona konstrukcja. Nazwę projektu i ostatnie zdarzenie można odczytać w rogu ekranu bez przesuwania kamery.

- Stalowe wieże na tle granatowej mgły
- Kolorowe linie łączące dzielnice
- Sterowanie w narożnikach ekranu

## Colors

Kropka na etykiecie nad wieżą, oświetlenie dzielnicy i prowadzący do niej most mają ten sam kolor projektu. Paleta powtarza się po sześciu dzielnicach. Turkus oznacza aktywność Codexa, a bursztyn aktywność Claude Code. Impulsy tych agentów w scenie 3D mają odcienie `#51efff` i `#ff9751`. Miętowa kropka sygnalizuje połączenie w trybie „Na żywo”. Czerwony puls nad wieżą oznacza oczekiwanie na zgodę.

## Typography

Interfejs używa lokalnego kroju Space Grotesk pod nazwą CSS `Space`. Tytuł aplikacji ma ciaśniejszy rozstaw liter. W stopce nazwa projektu jest większa od opisu zdarzenia. Cyfry o stałej szerokości utrzymują czas i liczbę modułów w równym rytmie.

## Layout

Scena wypełnia okno. U góry po lewej znajduje się znak z tytułem, po prawej przełącznik trybu i pełny ekran. U dołu po lewej widać aktywność, po prawej narzędzia kamery.

Do 620 px szerokości tytuł i nazwa projektu mają 16 px, a pozostałe napisy 12 px. Do 365 px znika znak przy tytule, a margines maleje do 10 px.

## Elevation & Depth

Mgła wygasza odległe budynki, a winieta przyciemnia brzegi kadru. Etykiety leżą nad sceną, niżej niż nagłówek i stopka. Cień tekstu (`0 2px 6px #000a`) poprawia czytelność na tle świateł.

## Shapes

Cienka ramka (1 px) otacza grupę przycisków. Przyciski mają mniejszy promień narożników niż obudowa. Z etykiety nad wieżą wychodzi pionowa linia (20 px), która zanika w kierunku dachu.

## Components

- **Tryb i kamera.** Wybór rozjaśnia tło przycisku. Aktywny obrót wyróżnia turkusowa ikona. Po najechaniu tło jaśnieje, a fokus klawiatury zaznacza turkusowy obrys (2 px z odstępem 2 px).
- **Etykieta projektu.** Kliknięcie przybliża dzielnicę, kolejne przywraca panoramę. Gdy brakuje miejsca, pierwszeństwo ma etykieta aktywnego projektu. Ręczne zbliżenie zachowuje etykietę wybranej wieży.
- **Aktywność.** Pod nazwą projektu pojawiają się agent, zdarzenie, czas i liczba modułów. Przy utracie połączenia w trybie „Na żywo” to miejsce zajmuje komunikat.

## Do's and Don'ts

### Zalecenia

- Utrzymuj ten sam kolor agenta na etykiecie i w stopce.
- Pozostaw środek panoramy na rozbudowę miasta.

### Ograniczenia

- Nie zasłaniaj wież stałymi panelami.
- Nie animuj montażu modułów przy włączonym ograniczeniu ruchu.
