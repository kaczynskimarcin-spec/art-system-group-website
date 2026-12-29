# ART SYSTEM GROUP - Industrial Premium

Data: 14.11.2026. Lokalna gałąź: `design/industrial-premium`. Punktem odniesienia jest `cc8fd7e`, zachowany na gałęzi `audit/seo-security-optimization`. Gałąź `main` pozostaje na `3b905b4`. Nie wykonano pushowania, merge ani wdrożenia. Konfiguracja cPanel pozostaje bez zmian.

## Kierunek wizualny

Nowa kompozycja wykorzystuje czerń, grafit i złamaną biel, duży krój Manrope, techniczne podpisy, cienkie linie i szerokie marginesy. Zachowano rozpoznawalny niebieski znak firmy; ciepły, stonowany akcent pojawia się w detalach.

- Hero: fotografia architektury logistycznej, duży nagłówek i wyraźny kontakt zamiast oka kamery i orbit.
- O firmie: osobna, jasna sekcja i istniejące dane o DPD, Urban Depot oraz zasięgu realizacji.
- Systemy: cztery karty z fotografiami i minimalistycznymi ikonami SVG; bez pozorowanych przycisków i strzałek na kartach usług.
- Portfolio: większe zdjęcia DPD i Raben, asymetryczna kompozycja, opisy i zakresy instalacji.
- Proces: numerowana lista etapów i czytelna hierarchia.
- Kontakt: wyeksponowany adres e-mail, osoby kontaktowe i aktywne numery telefonu. Polityka prywatności otrzymała wspólną estetykę przy zachowaniu całej treści.

Zdjęcie architektury pochodzi z istniejącego `assets/project-dpd.jpg`. Hero jest podpisane jako materiał ilustracyjny z archiwum strony. Nie przedstawiono go jako dowodu realizacji konkretnego obiektu. Zdjęcia portfolio i listę klientów zachowano. Nie dodano klientów, liczb, opinii ani certyfikatów.

## Animacje i interakcje

Jednorazowe, bardzo delikatne zbliżenie zdjęcia hero trwa 3,6 s. Karty pojawiają się podczas przewijania; ich przejścia trwają 0,65 s. Interakcje myszy obejmują lekkie powiększenie fotografii, linię pod linkiem i przesunięcie strzałki w prawdziwych odnośnikach. Nawigacja wskazuje aktualną sekcję. Brak animacji działających bez końca, parallaxu, dodatkowych bibliotek i backendu.

Zachowano `prefers-reduced-motion`, także podczas zmiany ustawienia, menu z klawiaturą, Escape, przywracanie i zatrzymywanie fokusu, skip link, natywne anchory i dostęp do treści bez JS. Na jasnych i ciemnych powierzchniach zastosowano odpowiednio dobrany fokus.

## Lokalny podgląd i porównanie

Z katalogu głównego repozytorium, z zainstalowanymi Node.js i Git:

```powershell
node tools/preview-industrial.mjs
```

- Porównanie z przełącznikiem: http://127.0.0.1:8130/
- Obecna wersja, zamrożona na `cc8fd7e`: http://127.0.0.1:8131/
- Industrial Premium, aktualne pliki robocze: http://127.0.0.1:8132/

Podgląd działa tylko na lokalnym interfejsie 127.0.0.1. Obecną wersję narzędzie odczytuje z Git do pamięci; nie wymaga przełączania gałęzi i nie nadpisuje plików. Można przełączać wersje w oknie porównania albo otworzyć dwa osobne okna przeglądarki. Porty 8130-8132 muszą być wolne. Jeśli podgląd już działa, wystarczy otworzyć powyższe linki. Zatrzymanie serwera uruchomionego w terminalu: Ctrl+C.

## Pliki

- `index.html`: nowy układ; istniejący head SEO i Schema.org zachowane.
- `style.css`: nowy system wizualny, responsywność, fokus i ruch.
- `script.js`: zachowana obsługa menu i reduced motion, nowe selektory kart oraz wskazywanie sekcji w nawigacji.
- `privacy.html`: wyłącznie wersja URL wspólnego CSS; treść bez zmian.
- `assets/industrial-architecture-1448.webp`, `assets/industrial-architecture-960.webp`: lekkie wersje istniejącej fotografii. Oryginał zachowany.
- `tools/preview-industrial.mjs`: lokalny podgląd i porównanie.
- `audit/industrial-premium-results.json`: wyniki weryfikacji.
- `DESIGN-INDUSTRIAL.md`: ten opis.

`.cpanel.yml`, `robots.txt`, `sitemap.xml` i proponowana konfiguracja Apache pozostały bez zmian.

## Testy

214 zaliczone asercje, 0 niepowodzeń. HTML obu stron poprawny. JavaScript przechodzi `node --check`. Testy Chrome obejmują 10 szerokości strony głównej (320-1920 px), cztery polityki prywatności, wczytywanie zdjęć, układ, nagłówki, anchory, klawiaturę, menu, reduced motion i wersję bez JS. Brak poziomego przepełnienia, błędów konsoli i niedostępnych zasobów. Porównano metadane i treść prawną z wersją bazową.

Axe-core: 0 wykrytych naruszeń na obu stronach przy 390 i 1440 px. Przejrzano również zrzuty desktopowe i mobilne. Axe pozostawia ręczną ocenę złożonych teł fotograficznych i części odnośników ikonowych; sprawdzono jawne etykiety przycisków kontaktowych portfolio. Kontrola nie stanowi pełnego audytu WCAG. Testy przeglądarkowe wykonano w Chrome; Safari i Firefox nie były objęte tym przebiegiem.

### Lighthouse - porównanie lokalne

| Wariant | Profil | Wydajność | Dostępność | Best practices | SEO | LCP | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: |
| Obecna wersja | mobile | 50 | 100 | 100 | 100 | 3.45 s | 0.000 |
| Industrial Premium | mobile | 73 | 100 | 100 | 100 | 3.13 s | 0.000 |
| Obecna wersja | desktop | 95 | 100 | 100 | 100 | 0.84 s | 0.001 |
| Industrial Premium | desktop | 96 | 100 | 100 | 100 | 0.93 s | 0.003 |

Lighthouse 13.6.0; ten sam Chrome, ta sama maszyna i identyczne nagłówki lokalnego serwera. Domyślny profil mobile i oficjalny profil desktop, symulowane ograniczenia, po jednym pomiarze każdego wariantu. Wyniki laboratoryjne mają zmienność i nie są produkcyjnymi Core Web Vitals. Pełne raporty HTML/JSON znajdują się lokalnie w `.idea/industrial-lighthouse-*`; podsumowanie i sumy źródeł są w `audit/industrial-premium-results.json`.
