# Personel Yönetim Sistemi

Şirketlerin çalışan kayıtlarını tek bir yerden yönetmesini sağlayan full-stack web uygulaması. Kullanıcılar sisteme kayıt olup giriş yapar; personel ekler, günceller, siler, arar ve filtreler.

Bu projeyi **Reopiya** bünyesinde geliştirdim. Başlangıç proje iskeleti Reopiya tarafından sağlandı; personel yönetimi, kimlik doğrulama, yetkilendirme ve arayüz özelliklerini ben geliştirdim.

> **Not:** Projede kullanılan veriler temsilîdir, gerçek kişi veya kurumlara ait değildir.

## Özellikler

**Personel yönetimi**
- Personel ekleme, güncelleme, silme ve detay görüntüleme
- Ad, soyad ve e-postaya göre, Türkçe karakterlere duyarlı arama
- Departman, pozisyon ve duruma (Aktif/Pasif) göre filtreleme
- Ad, soyad, departman, pozisyon, işe giriş tarihi ve duruma göre sıralama
- Sayfalama
- Seçilen departmana göre değişen pozisyon listesi

**Kimlik doğrulama ve güvenlik**
- Kayıt ve giriş ekranları
- JWT ile oturum yönetimi (token 24 saat geçerli)
- Şifrelerin BCrypt ile saklanması
- `ROLE_USER` ve `ROLE_ADMIN` rolleri; admin paneli yalnızca `ROLE_ADMIN` kullanıcılarına görünür

**Doğrulama ve hata yönetimi**
- Zorunlu alan, e-posta, maaş ve IBAN biçimi kontrolleri
- Tüm hatalar için ortak yanıt biçimi (`GlobalExceptionHandler`)

## Kullanılan teknolojiler

| Katman | Teknolojiler |
|---|---|
| Backend | Java 17, Spring Boot 3.5, Spring Security, Spring Data JPA, JJWT, Lombok |
| Frontend | React 19, Vite 8 |
| Veritabanı | PostgreSQL |
| API dokümantasyonu | springdoc-openapi (Swagger UI) |

## Klasör yapısı

```
├── backend/
│   ├── pom.xml
│   └── src/main/
│       ├── java/com/reopiya/employeemanagement/
│       │   ├── config/       # Güvenlik ve JWT ayarları
│       │   ├── controller/   # REST endpoint'leri
│       │   ├── dto/          # İstek ve yanıt modelleri
│       │   ├── entity/       # Veritabanı tabloları
│       │   ├── exception/    # Özel hata sınıfları
│       │   ├── repository/   # Veritabanı sorguları
│       │   └── service/      # İş kuralları
│       └── resources/application.properties
└── frontend/
    └── src/App.jsx           # Uygulamanın ana ekranları
```

## Kurulum

**Gerekenler:** Java 17, Maven, PostgreSQL ve Vite 8'in desteklediği bir Node.js sürümü (20.19+ veya 22.12+)

### 1. Veritabanı

```sql
CREATE DATABASE employee_db;
```

Tablolar ilk çalıştırmada otomatik oluşturulur.

### 2. Ortam değişkenleri

| Değişken | Açıklama |
|---|---|
| `DB_PASSWORD` | PostgreSQL şifresi (zorunlu) |
| `JWT_SECRET` | Token imzalama anahtarı, en az 32 karakter (zorunlu) |
| `DB_USERNAME` | PostgreSQL kullanıcı adı (varsayılan: `postgres`) |

### 3. Backend

Windows PowerShell:

```powershell
cd backend
$env:DB_PASSWORD="veritabani_sifreniz"
$env:JWT_SECRET="en-az-32-karakterlik-rastgele-bir-anahtar"
mvn spring-boot:run
```

macOS / Linux:

```bash
cd backend
export DB_PASSWORD="veritabani_sifreniz"
export JWT_SECRET="en-az-32-karakterlik-rastgele-bir-anahtar"
mvn spring-boot:run
```

Backend `http://localhost:9090` adresinde çalışır.

### 4. Frontend

Yeni bir terminalde:

```bash
cd frontend
npm install
npm run dev
```

Uygulama `http://localhost:5173` adresinde açılır.

### Admin yetkisi verme

Yeni kullanıcılar `ROLE_USER` rolüyle kaydedilir. Bir kullanıcıyı admin yapmak için:

```sql
UPDATE users SET role = 'ROLE_ADMIN' WHERE email = 'ornek@sirket.com';
```

Değişiklik, kullanıcı yeniden giriş yaptığında geçerli olur.

## API

`/auth` dışındaki isteklerde `Authorization: Bearer <token>` başlığı gerekir.

| Metot | Adres | Açıklama |
|---|---|---|
| POST | `/api/v1/auth/register` | Kullanıcı kaydı |
| POST | `/api/v1/auth/login` | Giriş ve token alma |
| GET | `/api/v1/employees` | Tüm personeller |
| GET | `/api/v1/employees/{id}` | Personel detayı |
| POST | `/api/v1/employees` | Personel ekleme |
| PUT | `/api/v1/employees/{id}` | Personel güncelleme |
| DELETE | `/api/v1/employees/{id}` | Personel silme |
| GET | `/api/v1/employees/search?keyword=` | Ad veya soyada göre arama |
| GET | `/api/v1/employees/filter?department=&status=` | Filtreleme |
| GET | `/api/v1/employees/sort?sortBy=&sortDirection=` | Sıralama |
| GET | `/api/v1/employees/page?page=&size=` | Sayfalı liste |
| GET | `/api/v1/employees/departments` | Departman ve pozisyonlar |

Swagger UI adresi: `http://localhost:9090/swagger-ui.html`

## Geliştirici

**Merve Demirel** · [github.com/mervedd](https://github.com/mervedd)
