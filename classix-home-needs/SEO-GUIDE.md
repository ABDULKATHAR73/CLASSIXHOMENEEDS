# SEO guide - Classix Home Needs (v2.6)

## Code-ல் ஏற்கெனவே முடிந்தவை (நீ ஒன்றும் செய்ய வேண்டாம்)
Server-side HTML, product / category pages, schema, sitemap.xml, robots.txt, llms.txt, llms-full.txt, share image, IndexNow.
Admin-ல் product / category / offer மாற்றினால் இவை எல்லாம் தானாகவே update ஆகும்.

## புதிய page: /location
Old Canara Bank Building / RC School Complex / Kottampatti Road / நத்தம் என்று எந்த வார்த்தையைத் தேடினாலும் கடை வரும்படி இந்தப் பக்கத்திலும் home பக்கத்திலும் முகவரி ஆங்கிலம் + தமிழில் உள்ளது. Google Business Profile-லும் **இதே முகவரியை எழுத்துப் பிசகாமல்** வை.

## நீ செய்ய வேண்டியவை (உன் கணக்கு தேவை - code-ல் செய்ய முடியாது)
உன் website முகவரி = Render URL அல்லது சொந்த domain. கீழே `https://YOUR-SITE` என்பதை அதனால் மாற்று.

### 1. Google Search Console (மிக முக்கியம)
1. https://search.google.com/search-console -> "Add property" -> **URL prefix** -> உன் முகவரியை இடு.
2. "HTML tag" முறையைத் தேர்ந்தெடு. வரும் `<meta name="google-site-verification" content="XXXX">` -ல் **XXXX** மட்டும் copy செய்.
3. Render -> Environment -> `GOOGLE_SITE_VERIFICATION` = XXXX -> Save (redeploy ஆகும்). (அல்லது Admin > SEO பகுதியில் paste செய்.)
4. Search Console-ல் **Verify** அழுத்து.
5. இடது menu "Sitemaps" -> `sitemap.xml` இடு -> Submit.
6. மேலே உள்ள "URL inspection" பெட்டியில் home URL-ஐ இட்டு **Request indexing** அழுத்து. முக்கிய 5-6 product page-க்கும் இதையே செய்.

### 2. Bing Webmaster Tools (Bing + ChatGPT search + Copilot + DuckDuckGo-க்கு)
1. https://www.bing.com/webmasters -> Add site. (Google Search Console-ல் இருந்து import செய்யலாம் - எளிது.)
2. அல்லது "HTML meta tag" முறை -> code-ஐ `BING_SITE_VERIFICATION` env-ல் இடு.
3. Sitemap submit செய். IndexNow தானாகவே வேலை செய்யும்.

### 3. Google Business Profile (Natham / "near me" தேடலுக்கு மிக பெரிய பலன்)
1. https://business.google.com -> உன் கடையை claim / verify செய் (Maps-ல் கடை ஏற்கெனவே இருந்தால் அதையே claim செய்).
2. Website = உன் முகவரி. Category = "Home goods store". நேரம் 9 AM - 9 PM. Phone, address இந்த website-ல் உள்ளபடியே **ஒரே மாதிரி** இருக்கட்டும்.
3. கடை படங்கள், products, offers சேர்; வாடிக்கையாளரிடம் Google review கேள். வாரம் ஒருமுறை ஒரு post போடு.

### 4. சொந்த domain (எ.கா. classixhomeneeds.in)
1. Domain வாங்கி Render -> Settings -> Custom Domains-ல் சேர்.
2. Render Environment-ல் `PUBLIC_URL=https://www.உன்-domain.in` என்று வை. இதனால் canonical, sitemap, schema எல்லாம் புதிய domain-க்கு மாறும்.
3. Search Console-ல் புதிய domain-ஐ மீண்டும் add செய்து sitemap submit செய்.

### 5. Render free plan தூங்குவது
Googlebot வரும்போது server தூங்கியிருந்தால் crawl தோல்வி ஆகலாம். Admin > Backup & Security-ல் **Keep-awake ON** வை.

## சோதிக்க
- `https://YOUR-SITE/robots.txt`, `/sitemap.xml`, `/llms.txt` திறந்து பார்.
- https://search.google.com/test/rich-results -> உன் home URL மற்றும் ஒரு product URL இடு (Product / LocalBusiness தெரிய வேண்டும்).
- https://pagespeed.web.dev -> mobile score.
- Search Console -> "Pages" -> Indexed எண்ணிக்கை வாரந்தோறும் ஏறுகிறதா என்று பார்.

## நேர்மையான எதிர்பார்ப்பு
- Code ஒரு தளத்தை **தகுதியாக்கும்**; "முதலிடம்" என்பது Google-ன் முடிவு. புதிய site-க்கு சில நாட்கள் முதல் சில வாரங்கள் ஆகும்.
- "Classix Home Needs" என்ற பெயர் தேடலில் முதலில் வருவது எளிது. "plastic bucket Natham" போன்ற தேடலில் வர product pages + Google Business Profile + reviews உதவும்.
- Chrome / Edge / Firefox / Safari-ல் தேடல் முடிவு **ஒரே search engine-ஐ** சார்ந்தது (Google அல்லது Bing). Browser வேறுபாட்டால் முடிவு மாறாது.
- Chrome-ல் டைப் செய்யும்போது தோன்றும் suggestions (autocomplete) நீ code-ல் கட்டுப்படுத்த முடியாது; நிறைய பேர் உன் பெயரைத் தேடினால் தானாக வரும். கடை பெயரை எல்லா இடத்திலும் (Maps, Facebook, WhatsApp, bill) ஒரே மாதிரி எழுது; "Classix" என்று தேடும் பழக்கத்தை உருவாக்கு.
