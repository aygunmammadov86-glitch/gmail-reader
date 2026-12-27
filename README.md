# gmail-reader

Gmail gelen kutusunu / arama sonuçlarını listeler ve seçilen e-postanın tam gövde metnini okur.
Kimi'de kaydedilmiş bir yetenekten (skill) türetilmiştir; burada bağımsız bir JavaScript betiği ve `SKILL.md` talimat dosyası olarak paylaşılır.

## Nasıl çalışır?
Gmail API'si veya OAuth kurulumu gerektirmez. Bunun yerine **zaten Gmail'e giriş yapmış açık bir tarayıcı sekmesinin DOM'unu** kullanır.
Bu yüzden sadece **sayfa içinde JavaScript çalıştırabilen araçlarda / ajanlarda** çalışır.

## Platform uyumluluğu

| Platform | Doğrudan çalışır mı? | Açıklama |
|---|---|---|
| **Kimi (browser agent)** | Evet (uyarlamayla) | Orijinal kaynak ortam. `scripts/gmail-dom.js` içindeki fonksiyonlar tarayıcı `evaluate` aracıyla çalıştırılabilir. |
| **Claude (Agent Skills)** | Kısmen / koşullu | `SKILL.md` Claude'un skill formatına uygundur. Ancak betiğin çalışması için Claude'un kontrol ettiği bir tarayıcıda (Computer Use / tarayıcı uzantısı vb.) oturum açık olmalı ve sayfaya JS enjekte edilebilmelidir. Claude Code tek başına (terminalde) çalıştırırsa Gmail oturumuna erişemez. |
| **Gemini (Gem'ler)** | Hayır (betik olarak) | Gem'ler özel talimat taşır, tarayıcı DOM betiği çalıştırmaz. Gemini'de Gmail okumak için Gem talimatı yerine Gemini'nin yerleşik Gmail/Workspace entegrasyonunu kullanmak daha doğrudur. |
| **ChatGPT (Custom GPT)** | Hayır (betik olarak) | Custom GPT’ler tarayıcınızdaki Gmail sekmesine JS enjekte edemez. E-posta okuma için GPT Actions (OpenAPI) ile bir arka uç API’sine veya ChatGPT’nin kendi e-posta bağlayıcılarına ihtiyaç vardır. |

## Hızlı deneme (manuel test)
1. Chrome’da `https://mail.google.com/mail/u/0/#inbox` açın.
2. Geliştirici araçlarını (F12 → Console) açın.
3. `scripts/gmail-dom.js` dosyasının içeriğini yapıştırıp Enter’a basın.
4. Çalıştırın:

~~~js
await window.gmailReader.list({ max: 5 });
await window.gmailReader.read({ index: 0 });
~~~

## Sınırlar ve uyarılar
- **Okundu işareti:** `read()` mesaja tıklar; Gmail mesajı okundu olarak işaretleyebilir.
- **DOM kırılganlığı:** `.zA`, `.bqe`, `.a3s` gibi sınıflar Google tarafından değiştirilebilir. Boş sonuç dönerse seçicileri güncelleyin.
- **Uzunluk sınırı:** Gövde metni ilk 15.000 karakterle sınırlandırılmıştır (`slice(0, 15000)`).

## Lisans
MIT — bkz. [LICENSE](LICENSE).
