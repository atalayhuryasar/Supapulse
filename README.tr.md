# Supapulse — Supabase Keep-Alive Tool ⚡

[![CI](https://github.com/atalayhuryasar/Supapulse/actions/workflows/ci.yml/badge.svg)](https://github.com/atalayhuryasar/Supapulse/actions/workflows/ci.yml)
[![Release](https://img.shields.io/github/v/release/atalayhuryasar/Supapulse?color=3ecf8e)](https://github.com/atalayhuryasar/Supapulse/releases)
[![License: MIT](https://img.shields.io/badge/License-MIT-emerald.svg)](https://opensource.org/licenses/MIT)
[![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)](https://nextjs.org/)

Supapulse, Supabase ücretsiz katman projelerinizin **7 günlük inaktivite nedeniyle duraklatılmasını (pause)** otomatik olarak engelleyen açık kaynaklı bir SaaS & Keep-Alive aracıdır.

---

## 🎯 Özellikler

- **Günlük Otomatik Nabız (Daily Pings):** Her gün saat 04:00 UTC'de projelerinize otomatik ping atarak veritabanı motorunu kesintisiz canlı tutar.
- **Doğrudan PostgreSQL Sorgusu (PostgREST):** Sadece yüzeysel endpoint'ler değil; hedef tablolar üzerinden gerçek `SELECT ... LIMIT 1` sorgusu çalıştırarak Supabase'in 7 günlük duraklatma sayacını sıfırlar.
- **İsteğe Bağlı Özel Hedef Tablo (Target Table):** Projenizdeki özel bir tabloyu (`todos`, `products`, `profiles` vb.) belirtebilir veya Supapulse'ın popüler tabloları otomatik keşfetmesini sağlayabilirsiniz.
- **Çok Katmanlı Güvenlik Ağı (Fallback):** Hedef tablo bulunamasa bile REST Gateway (`OPTIONS /rest/v1/`), GraphQL (`POST /graphql/v1`) ve Auth motoru üzerinden API ağ geçidine resmi trafik kaydettirir.
- **Tek Tıkla Manuel Test ("Ping Now"):** Projenizin anlık durumunu, yanıt süresini ve HTTP kodunu panelden test edebilme.
- **Hata & Kurtarma (Recovery) Webhook Bildirimleri:** Ping başarısız olduğunda Discord, Slack veya özel webhook adresinize anlık uyarı, proje tekrar ayağa kalktığında ise otomatik kurtarma bildirimi gönderir.
- **Özelleştirilebilir Dinamik SVG Durum Rozetleri:** Reponuzun README dosyasına canlı durum rozeti ekleyin ve `?label=...` ile özel etiket belirleyin.
- **Şeffaf ve Güvenli:** Sadece projenizin **Anon Public Key** bilgisi saklanır. Gizli `service_role` anahtarınız asla istenmez veya saklanmaz.
- **Supabase Auth:** GitHub OAuth ve E-posta (Magic Link) ile hızlı giriş.
- **Vercel Cron:** Ek sunucu maliyeti olmadan sıfır maliyetli altyapı (`vercel.json`).

---

## 🛠️ Nasıl Çalışır? (Çok Katmanlı Ping Stratejisi)

Supabase, ücretsiz projeleri uyku moduna alırken **veritabanı sorgularını (PostgreSQL)** ve **API Gateway trafiğini** inceler. Supapulse bu süreci 4 aşamalı kurşun geçirmez bir mimari ile garantiye alır:

### 🛡️ Katman 0: Özel Heartbeat RPC (Önerilen & Sıfır Veri İfşası)
Tablo adı paylaşmak istemiyor veya Row Level Security (RLS) kurallarıyla uğraşmak istemiyorsanız, Supabase Dashboard -> **SQL Editor** sekmesinde şu 1 satırlık fonksiyonu çalıştırın:

```sql
create or replace function public.supapulse_heartbeat()
returns text language sql security definer as $$ select 'pulse_ok'; $$;
grant execute on function public.supapulse_heartbeat() to anon, authenticated;
```

* **Neden En İdeal Yöntem?**
  * **Sıfır Tablo İfşası:** Hiçbir tablo adı veya kullanıcı verisi okunmaz.
  * **RLS Korumalı:** `SECURITY DEFINER` kullandığı için tablolardaki kilitli RLS politikalarından etkilenmez.
  * **Doğrudan PostgreSQL Çalıştırması:** PostgREST üzerinden `POST /rest/v1/rpc/supapulse_heartbeat` çağrısı yaparak PostgreSQL motorunun uyku sayacını %100 sıfırlar.

---

### 🤖 AI Agent İle Tek Tıkla Kurulum ve Canlıya Alma (Cursor, Windsurf, Claude)

Yapay zeka kodlama asistanlarıyla geliştirme yapıyor veya otonom bir ajanın sizin yerinize hiç kod yazmadan Supapulse'ı kurmasını istiyorsanız, detaylı istemlerin yer aldığı [AGENT_GUIDE.tr.md](AGENT_GUIDE.tr.md) rehberimizi inceleyin:
* **Hedef Proje Bağlantısı:** Heartbeat fonksiyonunu kurup public anahtarları otomatik listeler.
* **Sıfır Kodla Self-Host Kurulum:** Otonom agent'lara (Claude Code, Antigravity, Cursor Agent) Vercel + Supabase üzerinde sıfırdan canlı bir Supapulse örneği kurdurur.

> **Hızlı Proje Entegrasyon İstemi:**
> *"Supabase veritabanımı Supapulse keep-alive servisine hazırlamak için şu SQL'i çalıştır: `create or replace function public.supapulse_heartbeat() returns text language sql security definer as $$ select 'pulse_ok'; $$; grant execute on function public.supapulse_heartbeat() to anon, authenticated;` ve ardından bana proje URL ve Anon Public Key bilgilerimi ver."*

---

1. **Katman 1: Doğrudan Tablo Okuma (PostgREST):**
   * Kullanıcı bir tablo belirttiyse (örn. `profiles`), doğrudan o tabloya `GET /rest/v1/profiles?select=*&limit=1` isteği atılır.
   * Tablo belirtilmediyse en yaygın 15 tablo (`reservations`, `activities`, `profiles`, `users`, `todos`, `posts` vb.) paralel olarak taranır ve ilk yanıt veren tablo üzerinden gerçek SQL okuması gerçekleştirilir.
2. **Katman 2: API Gateway & GraphQL Yoklaması:**
   * Projede tablolar tamamen kilitliyse veya özel isimlere sahipse, Kong API Gateway'e `OPTIONS /rest/v1/` ve `POST /graphql/v1` çağrıları gönderilerek ağ geçidi seviyesinde meşru API trafiği kaydedilir.
3. **Katman 3: Kimlik Doğrulama Motoru (GoTrue):**
   * Son güvenlik katmanı olarak `/auth/v1/recover` ve `/auth/v1/health` uç noktaları tetiklenir.

---

### 🛡️ Canlı GitHub Durum Rozeti (Shields.io Uyumlu)

Projelerinizin aktiflik ve uyanıklık durumunu GitHub reponuzun `README.md` dosyasında canlı bir rozet olarak sergileyebilirsiniz:

```markdown
[![Supapulse Status](https://supapulse.huryasar.com/api/projects/<PROJE_ID_BURAYA>/badge)](https://supapulse.huryasar.com)
```

Bu uç nokta, SVG tabanlı canlı bir rozet üretir (sağlıklı projeler için zümrüt yeşili `#3ecf8e` renginde `awake`, hata durumunda kırmızı `#ef4444` renginde `failing`, duraklatılmışsa sarı `#d29922` renginde `paused`). Bu kodu Supapulse panelindeki proje kartından tek tıkla kopyalayabilirsiniz!

İsteğe bağlı: `?label=` ile soldaki metni değiştirebilirsiniz. İzin verilen karakterler harf, rakam, boşluk, `.`, `_` ve `-`; en fazla 32 karakter.

Rozet 15 saniye cache'lenir (`max-age=15, s-maxage=15`); durum değişikliği ~15s içinde yansır. GitHub'ın görsel proxy'si bunun üzerine kendi gecikmesini ekleyebilir.

---

### 🔔 Otomatik Hata Bildirimleri (Discord & Slack Webhook)

Projeniz beklenmedik bir şema değişikliği, geçersiz anahtar veya ağ kesintisi nedeniyle ping alamadığında anında haberdar olun:
* **Discord Entegrasyonu:** HTTP durum kodunu, hata açıklamasını ve zaman damgasını içeren zengin içerikli gömülü (embed) bildirimler.
* **Slack ve Özel Webhook:** Herhangi bir kesinti durumunda otomatik olarak tetiklenen JSON uyarıları.
* Proje düzenleme modalında webhook bağlantınızı anında test edebileceğiniz **"Test Et"** butonu bulunur.
* **Yalnızca HTTPS:** webhook adresleri herkese açık `https` uç noktaları olmalıdır. Loopback, özel ağ ve bulut metadata adresleri reddedilir (SSRF koruması); bu nedenle `http://localhost` webhook hedefi olarak kullanılamaz.

---

## 🚀 Kurulum & Çalıştırma (Self-Hosting)

### 1. Depoyu Klonlayın ve Bağımlılıkları Kurun

```bash
git clone https://github.com/kullanici/supapulse.git
cd supapulse
npm install
```

### 2. Supabase Veritabanını Hazırlayın

1. Yeni bir Supabase projesi oluşturun.
2. Supabase Dashboard -> **SQL Editor** sekmesine gidin.
3. Kök dizindeki [supabase_schema.sql](./supabase_schema.sql) dosyasının içeriğini yapıştırıp çalıştırın (`Run`). Bu işlem `projects` ve `ping_logs` tabloları ile RLS politikalarını oluşturur.

### 3. Çevre Değişkenlerini Tanımlayın

`.env.example` dosyasını `.env.local` olarak kopyalayın:

```bash
cp .env.example .env.local
```

Aşağıdaki değişkenleri doldurun:

```env
NEXT_PUBLIC_SUPABASE_URL=https://your-project-id.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-supabase-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-supabase-service-role-key

# Zorunlu — tanımlı değilse /api/cron/ping çalışmayı reddeder
CRON_SECRET=your-random-cron-secret-key
# Prodüksiyon: auth yönlendirmelerinde kullanılan yayın adresiniz
NEXT_PUBLIC_SITE_URL=http://localhost:3000
```

### 4. Geliştirme Sunucusunu Başlatın

```bash
npm run dev
```

Tarayıcınızda [http://localhost:3000](http://localhost:3000) adresine gidin.

---

## ⏱️ Vercel Üzerinde Cron Job Kurulumu

Vercel'e deploy ederken projenize `CRON_SECRET` ortam değişkenini eklediğinizden emin olun. Vercel, `vercel.json` dosyasında tanımlanan schedule (`0 4 * * *`) uyarınca her gün `/api/cron/ping` endpoint'ini periyodik olarak güvenli bir şekilde tetikleyecektir.

`CRON_SECRET` tanımlı değilse endpoint **fail-closed** davranır: isteği işlemez ve `500` döner. Bu, yanlış yapılandırılmış bir kurulumda cron'un herkese açık kalmasını engeller.

---

## 🔒 Güvenlik ve Gizlilik

1. **Hassas Anahtar Yok:** Supapulse hiçbir zaman Supabase `service_role` anahtarı istemez veya saklamaz. Yalnızca herkese açık `anon` / `publishable` anahtarlar kullanılır.
2. **Row Level Security (RLS):** Her kullanıcı yalnızca kendi kayıtlı projelerini görüntüleyebilir, düzenleyebilir veya silebilir.
3. **Korumalı Cron Worker:** `/api/cron/ping` uç noktası geçerli bir `Authorization: Bearer <CRON_SECRET>` başlığı olmayan istekleri reddeder ve `CRON_SECRET` tanımlı değilse hiç çalışmaz (fail-closed).
4. **Giden istek doğrulaması:** Webhook adresleri herkese açık `https` uç noktaları olmalıdır; loopback, özel ağ, link-local ve bulut metadata adresleri DNS çözümlemesinden sonra reddedilir (SSRF koruması).
5. **Rozet sertleştirmesi:** `?label=` parametresi beyaz listeye tabidir ve XML olarak kaçırılır; rozet yanıtları `Content-Security-Policy: default-src 'none'` ve `X-Content-Type-Options: nosniff` başlıklarıyla sunulur.

---

## 🛡️ Lisans

Bu proje **MIT Lisansı** ile lisanslanmıştır.
