# BLOOMÉ — White / Silver editorial website

Separate Design-Vorschau mit Kampagnenmotiv, animierten Produktverpackungen, filterbarem Produktkarussell, Produktdetails, Method-Bereich sowie einem Ausblick auf Find Your Map. Der alte Strähnen-Scroll ist entfernt. Die Bilder und Verpackungen sind vorläufige Visualisierungen für das spätere echte Shooting, keine Produktabbildungen.

Die Website ist statisch. Lokal im Ordner der HTML-Datei starten:
```sh
python3 -m http.server 8000
```
Danach http://localhost:8000 öffnen. Die Shop-Links verweisen weiterhin auf den bestehenden externen Shop. Kein Shopify-Backend oder Checkout wird verändert. Find Your Map bleibt ein Ausblick; die Map-Logik wird separat entwickelt.

## Bildmotive ersetzen
- campaign.webp: großes Kampagnenmotiv
- collection.webp: Gruppenaufnahme der Kollektionen
- method.webp: Kit und Zubehör (alternatives Kampagnenmotiv)
- wefts.webp: Studio-Visualisierung nach Originalfotos der sechs Double Tape Wefts
- pack-0.webp bis pack-3.webp: illustrative Produktaufnahmen der quadratischen Originalverpackung (150 × 150 × 50 mm, weiß mit Sichtfenster), mit transparentem Hintergrund
- lob.webp, layers.webp, one-length.webp: vorläufige Haarschnitt-Referenzen

## Hero-Medium
Das Kampagnenmotiv startet randlos unter der transparenten Navigation. Das BV-Monogramm ist vorläufig. Für das echte Kampagnenvideo kann die Hero-Medienebene durch ein stummes Inline-Video mit dem vorhandenen Bild als Poster ersetzt werden; bei reduzierter Bewegung bleibt das Poster sichtbar.
