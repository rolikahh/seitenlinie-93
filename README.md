# Seitenlinie 93

Ein einfacher Fußball-Manager für den Browser im Stil der frühen 90er. Vorbilder sind Bundesliga Manager Professional und Anstoss. Vereine, Spieler und Sponsoren sind erfunden.

## Starten

`index.html` im Browser öffnen. Es gibt keinen Build-Schritt und keine Abhängigkeiten, nur die Schriften kommen von Google Fonts. Der Spielstand liegt im Browser.

## Aufbau

| Datei | Inhalt |
| --- | --- |
| `js/daten.js` | Vereine, Namen, Texte und die Stellschrauben für die Schwierigkeit (`balance`) |
| `js/engine.js` | Spiellogik ohne Oberfläche |
| `js/grafik.js` | Pixelgrafik und Torszenen |
| `js/ui.js` | Bedienoberfläche und Speichern |
| `css/stil.css` | Gestaltung, auch fürs Handy im Hochformat |
| `test/simulation.js` | Spielt Karrieren automatisch durch und gibt Kennzahlen aus |

## Balance prüfen

```
node test/simulation.js 9 3
```

Spielt 9 Karrieren über höchstens 3 Saisons.
