# Soraw bankleri

Bul papkadaǵı hár bir `.json` fayl bir bank. Jańa bank qosıw ushın jańa fayl qosıw jetkilikli, kod ózgermeydi.

- `id` hám sorawlardıń `id` leri barlıq banklerde qaytalanbawı kerek.
- `section` hám `level` mánisleri `../spec2026.ts` te, soraw túrleriniń (Y1, Y2, Y3) maydanları `../bank.ts` te.
- Tekst úsh tilde jazıladı: `{ "kaa", "uz", "ru" }`. Úsh tilde birdey formula bir qatar etip jazıladı.
- Formulalar ápiwayı jazıladı: `√(x + 1)`, `x²`, `3^(2x − 1)`, `(a + b)/2`, `∫₀² (2x − x²) dx`, `log₂(x − 3)`. Sayt olardı baspadaǵıday etip kórsetedi. Bunday jazıwǵa sıymaytuǵın formula `$...$` ishinde LaTeX penen jazıladı, mısalı `$C_7^3$`.
- Y1: `correct` hám úsh `wrong`. Y2: `pairs` hám artıq variantlar `extra`. Y3: `steps` durıs izbe-izlikte.
- `solutionSteps` (májbúriy emes): qádemlep sheshim. Hár qádemde `title` (ne isleymiz), `reason` (teorema yamasa qaǵıyda), `calc` (esaplaw). Ol tek juwap berilgennen keyin kórinedi.
- `figures` (májbúriy emes): sızılmalar, úlgi `sizilmali-1.json` da. `main` shárt penen birge kórinedi, basqaları (mısalı kesim) tek `figure` jazılǵan qádemde.
  - `points`: noqatlardıń esaptıń óz sanlarındaǵı koordinataları (`[0, 12]`, `"3√3"`) yamasa `mid` (orta), `foot` (perpendikulyar ultanı), `meet` (kesilisiw noqatı). Deneler ushın úsh koordinata hám `view`.
  - `elements`: `line`, `area`, `circle` (shar ushın `sphere`), `sector`, `angle`, `points`. Kórinbeytuǵın qırǵa `dashed` qoyıladı, sızıq jazıwın ekinshi tárepke `inside` ótkeredi.
  - Konus hám cilindr ultanı: `circle` ge `flat`, joqarǵı ultanına `seen` da qosıladı.
  - Grafikler: `axes` (kósherler, `xs`, `ys` sanları), `curve` (kópaǵzalı koefficientleri, bos aǵzadan baslap), `between` (eki grafik arasındaǵı maydan). Biyik grafikti `stretch` qısadı.
  - Qádemdegi `add` jańa bólekti qosadı (oǵan shekem kórinbeydi), `mark` reń menen ajıratadı.
  - Test sızılmadaǵı uzınlıq hám múyesh jazıwların koordinatalar menen salıstıradı: sáykes kelmese, qáte shıǵadı.
- Kod ishindegi dáslepki 35 sorawdıń sheshimleri `src/data/starterSolutions.json` da, soraw `id` si boyınsha.
- «Tezirek jolı» usınısları `../tips.json` da, soraw `id` si boyınsha, úsh tilde. Admin sorawdı ózgertse, usınıs kórinbeydi.
- `use`: `practice` bolsa, sorawlar izbe-iz tapsırmalarda shıǵadı; jazılmasa yamasa `diagnostic` bolsa, tek diagnostika testinde. Metodist panelindegi «Tayar bazadan sorawlar tańlaw» bazası (`"use": "tests"`) bul papkada SAQLANBAYDI: repo hám sayt faylları hámmege ashıq. Ol tek Firestore da (`testBanks`), onı tek adminler oqıydı. Jańa soraw metodist panelinen fayl arqalı qosıladı (tek Y1; sızılma bolsa, tek `main`, `between` siz). Járiyalanǵan testler sorawdı `id` boyınsha tabadı, sonlıqtan `id` lerdi ózgertpeń.
- Tapsırmalar `../stages.json` da dúziledi: hár bólimde ańsattan quramalıǵa qaray 5 tapsırma, hár tapsırmada 5 sorawdıń `id` leri. Hár `practice` sorawı bir tapsırmada turıwı kerek, artıq soraw bul papkada qalmawı kerek.
- Muǵallimniń nátiyjesinde tapsırmanıń tártip nomeri saqlanadı (`practice.ts`, `savedNumber`). Tapsırma ishindegi sorawdı almastırıwǵa boladı, biraq tapsırmalardıń ornın almastırmań.
- `status` metodist tastıyıqlaǵansha `draft`, sońınan `approved`.

Tekseriw: `bun test src`.
