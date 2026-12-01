# SEO guide - Classix Home Needs (v2.7)

## Code-ல் முடிந்தவை (நீ ஒன்றும் செய்ய வேண்டாம்)
Admin-ல் product / category / offer / முகவரி மாற்றினால் இவை எல்லாம் தானாகவே update ஆகும்.

| பகுதி | என்ன இருக்கிறது |
|---|---|
| Server-side HTML | JavaScript இல்லாமலே Google / AI crawler முழு கடையையும் படிக்கும் |
| பக்கங்கள் | `/` `/natham` `/wholesale` `/about` `/faq` `/location` `/products` + ஒவ்வொரு category + ஒவ்வொரு product |
| Schema (JSON-LD) | HomeGoodsStore + WebSite + WebPage + ItemList + Product + BreadcrumbList + AboutPage + ContactPage; பெயர் வகைகள் (Classix / Classic / கிளாசிக்) `alternateName`-ல் |
| Title / description | ஒவ்வொரு பக்கத்துக்கும் தனி; Tamil + English; "Classic Home Needs" என்றும் எழுதப்படும் என்று குறிப்பு |
| sitemap.xml | எல்லா பக்கமும் + படங்கள் |
| robots.txt | Google, Bing, Apple, DuckDuckGo, Yandex, ChatGPT (OAI-SearchBot, GPTBot), Claude (Claude-SearchBot, ClaudeBot), Perplexity, Gemini (Google-Extended), Meta, Amazon, Mistral எல்லாருக்கும் அனுமதி + `Content-Signal` |
| llms.txt / llms-full.txt | AI assistant-க்கான கடை விவரம் + கேள்வி-பதில் + பொருள் பட்டியல் |
| Markdown நகல் | ஒவ்வொரு பக்கத்தின் `.md` (எ.கா. `/natham.md`) அல்லது `Accept: text/markdown` - AI agent எளிதாகப் படிக்க |
| IndexNow | Admin-ல் save செய்ததும் Bing / Yandex / Naver-க்கு தானாக தெரிவிக்கும் |
| security.txt | `/.well-known/security.txt` (கடை email உள்ளபோது) |
| படங்கள் | alt text, அளவு (width/height), lazy-load |

## நீ செய்ய வேண்டியவை (உன் கணக்கு தேவை - code-ல் செய்ய முடியாது)
"நத்தம் shop", "near me" தேடலில் மேலே வருவதற்கு **#1 காரணி Google Business Profile**. கீழே முக்கியத்துவ வரிசையில்:

### 1. Google Business Profile (மிக மிக முக்கியம)
1. https://business.google.com -> கடையை claim / verify செய் (Maps-ல் ஏற்கெனவே இருந்தால் அதையே).
2. **Primary category = "Home goods store"**. கூடுதல்: Kitchen supply store, Gift shop, Toy store, Plastic goods wholesaler (உண்மையில் இருப்பவை மட்டும்).
3. Website = உன் முகவரி. Phone, address, நேரம் (9 AM - 9 PM) இந்த website-ல் உள்ளபடியே **ஒரே மாதிரி** (NAP) இருக்கட்டும்:
   `Classix Home Needs, Old Canara Bank Building, RC School Complex, Kottampatti Road, Natham, Dindigul, Tamil Nadu 624401`
4. கடை உள்ளே / வெளியே, பொருட்கள் படங்கள் சேர் (படம் உள்ள profile-க்கு அதிக வழி கேட்பு). வாரம் ஒரு post.
5. வாடிக்கையாளரிடம் **Google review** கேள் - தொடர்ந்து (வாரம் சில). எல்லா review-க்கும் பதில் எழுது. Review-ஐ "நல்லது என்றால் மட்டும் review போடு" என்று வடிகட்டக் கூடாது (Google விதி மீறல்).

### 2. Google Search Console
1. https://search.google.com/search-console -> Add property -> **URL prefix** -> உன் முகவரி.
2. "HTML tag" முறை -> `content="XXXX"`-ல் XXXX மட்டும் copy -> **Admin > SEO > Google Search Console verification code**-ல் paste -> Save -> Search Console-ல் Verify.
3. Sitemaps -> `sitemap.xml` -> Submit.
4. URL inspection-ல் `/`, `/natham`, `/wholesale`, `/faq`, `/location` ஆகியவற்றுக்கு **Request indexing**.

### 3. Bing Webmaster Tools + Bing Places (ChatGPT / Copilot / DuckDuckGo-க்கு ஆதாரம் Bing index தான்)
1. https://www.bing.com/webmasters -> Search Console-இல் இருந்து import செய்யலாம். அல்லது meta tag code-ஐ **Admin > SEO > Bing Webmaster verification code**-ல் இடு.
2. https://www.bingplaces.com -> கடையை claim செய் (Google Business Profile-இல் இருந்து import).
3. Apple Maps: https://businessconnect.apple.com -> கடையை claim செய்.

### 4. கடையின் சரியான இடம் (Maps pin)
Google Maps-ல் கடையைத் திற -> pin மீது right-click -> முதல் எண் (latitude), இரண்டாம் எண் (longitude) -> **Admin > SEO > Shop latitude / longitude**-ல் இடு (5 தசம எண்கள் வரை). அப்போது schema-வில் `geo` சேரும். (தவறான எண் போட்டால் கெடுதல், உறுதி இல்லையென்றால் காலியாக விடு.)

### 5. கடை பெயர் எங்கும் ஒரே மாதிரி (AI + Google நம்ப)
Facebook, Instagram, YouTube, WhatsApp Business, JustDial, bill, board - எல்லாவற்றிலும் **Classix Home Needs - Natham** + முகவரி + போன் ஒரே மாதிரி. Facebook / Instagram / YouTube பக்கங்கள் உருவாக்கி **Admin > Social**-ல் link கொடு - schema `sameAs`-ல் தானாகச் சேரும் (AI-க்கு "இது ஒரே கடை" என்று உறுதிப்படுத்தும்).
நத்தம் உள்ளூர் listing: JustDial, Sulekha, IndiaMART (மொத்த விற்பனைக்கு), Facebook page.

### 6. சொந்த domain (எ.கா. classixhomeneeds.in)
1. Domain வாங்கி Render -> Settings -> Custom Domains.
2. Render Environment: `PUBLIC_URL=https://www.உன்-domain.in` -> canonical, sitemap, schema எல்லாம் புதிய domain-க்கு மாறும். Search Console-ல் புதிய domain சேர்த்து sitemap submit.
(இப்போது `onrender.com` முகவரியில் இருப்பதால், "classixhomeneeds" என்ற பெயர் தேடலுக்கு சொந்த domain கூடுதல் பலம்.)

### 7. Render free plan தூங்குவது
Googlebot வரும்போது server தூங்கியிருந்தால் crawl தோல்வி ஆகும். **Admin > Backup & Security > Keep-awake ON**.

## சோதிக்க
- `https://YOUR-SITE/robots.txt`, `/sitemap.xml`, `/llms.txt`, `/natham`, `/faq`, `/natham.md`
- https://search.google.com/test/rich-results -> `/` மற்றும் ஒரு product URL.
- https://pagespeed.web.dev -> mobile score.
- Search Console -> Pages -> Indexed எண்ணிக்கை வாரந்தோறும் ஏறுகிறதா.
- 2-4 வாரத்துக்குப் பின் கீழ்க்காணும் தேடல்களைச் செய்து பார்: `Classix Home Needs`, `Classic Home Needs Natham`, `கிளாசிக் ஹோம் நீட்ஸ்`, `Natham home needs shop`, `நத்தம் வீட்டு உபயோகப் பொருட்கள் கடை`, `Natham wholesale`.

## நேர்மையான எதிர்பார்ப்பு
- Code ஒரு தளத்தை **தகுதியாக்கும்**; "முதலிடம்" என்பது Google / Bing-ன் முடிவு - யாராலும் உறுதி தர முடியாது. புதிய site-க்கு சில நாட்கள் முதல் சில வாரங்கள் ஆகும்.
- கடை பெயர் தேடலில் (Classix Home Needs / கிளாசிக் ஹோம் நீட்ஸ்) முதலில் வருவது எளிது. "Natham shop", "best shop in Natham" போன்ற பொதுத் தேடலில் வர **Google Business Profile + review எண்ணிக்கை + புவி அருகாமை** தான் முக்கியம்.
- ChatGPT / Gemini / Claude / Perplexity பதில்கள் அவற்றின் index (Bing, Google) + இணையத்தில் கடை பெயர் எத்தனை இடங்களில் வருகிறது என்பதைப் பொறுத்தது. Code அவற்றுக்குத் தேவையானதை எல்லாம் தருகிறது; மீதி மேலே 1, 3, 5 படிகள்.
- "best / No.1" என்று நாங்கள் எங்கும் பொய்யாக எழுதவில்லை; போலி rating / review schema சேர்க்கவில்லை (Google தண்டிக்கும்).
- Chrome-ல் தோன்றும் suggestions (autocomplete) code-ல் கட்ட முடியாது; பலர் உன் பெயரைத் தேடினால் தானாக வரும்.
