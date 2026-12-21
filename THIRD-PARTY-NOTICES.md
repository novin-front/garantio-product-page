# Attribution

- Garantino code: GPL-2.0-or-later; see LICENSE.txt.
- Local Vazirmatn by Saber Rastikerdar and contributors: SIL OFL 1.1, see assets/Vazirmatn-OFL.txt.
- Local SVG admin artwork follows the user-provided GPL CrawlPress reference; see the main project's THIRD-PARTY.md. Reference files were not modified.
- Garantino logo and certificate artwork are original project vector assets; certificate preview images are actual generated sample documents.
- The WebP panel images are cropped screenshots of isolated Garantino test environments with synthetic data. The logo and audience illustrations are local SVG artwork. The hero and feature icon source artwork was generated for Garantino and is included as optimized WebP assets.
- Visual direction follows the user-supplied Storify product page archive. No Storify photos, story assets or scripts are redistributed.

## Browser PDF engine

- PHP 8.3 Asyncify and @php-wasm/universal 3.1.54 from [WordPress Playground source](https://github.com/WordPress/wordpress-playground/tree/b64c3a5e4dad38194f8c8bca58269221564ac1da), GPL-2.0-or-later. runtime.bin is the gzip-compressed PHP WebAssembly binary.
- [PDF.js 6.5.438](https://github.com/mozilla/pdf.js), Apache 2.0. [fflate 0.8.4](https://github.com/101arrowz/fflate), MIT. Licenses are in engine/.
- engine/renderer.zip contains PHP sources and license notices for the preset renderer, mPDF and its runtime dependencies, Endroid QR Code, artwork and fonts. The browser adapter supplies fictional records and local substitutes for WordPress functions. No customer database is connected.

- MQTT.js 5.18.0, MIT, see engine/mqtt-LICENSE.md. New card events are encrypted in the browser and stored in Supabase. Legacy demo messages use the public HiveMQ test broker with browser-side encryption and retained demo history.
