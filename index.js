const express = require('express');
const fs = require('fs');
const path = require('path');
const multer = require('multer');

const app = express();
const PORT = process.env.PORT || 3000;
const DATA_FILE = path.join(__dirname, 'data', 'site.json');
const UPLOAD_DIR = path.join(__dirname, 'public', 'uploads');

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

const storage = multer.diskStorage({
  destination: UPLOAD_DIR,
  filename: (req, file, cb) => {
    const suffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const safeName = file.originalname.replace(/[^a-zA-Z0-9.-]/g, '-');
    cb(null, `${suffix}-${safeName}`);
  }
});

const upload = multer({ storage });

const ADMIN_PASSWORD = '11111111';

const DEFAULT_SETTINGS = {
  siteName: 'Shwe San Eain',
  accentColor: '#c02e2e',
  heroSubtitle: 'ပုသိမ်ရှိ သင့်အတွက် အပန်းဖြေ နေအိမ်',
  heroText: 'Shwe San Eain တွင် ခံစားရန် ပရိဖူမှုပြည့်စုံ၊ ကြင်နာသော ဝန်ဆောင်မှုနှင့် သတိရစရာ သက်သာစွာ တည်းခိုနိုင်ပါသည်။',
  heroImage: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=1400&q=80',
  room1Title: 'Simple room',
  room1Text: 'တစ်ထပ်တည်းကို ခြုံလှမ်းနိုင်ပြီး လေထိန်းစနစ်နှင့် အခမဲ့ Wi-Fi ပါရှိသည်။',
  room1Image: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=70',
  room2Title: 'Special rooms',
  room2Text: 'ခိုင်မာသည့် အခန်းများလည်း ခေတ်ပြိုင် ဓလေ့နှင့် အလင်းရောင် ပြည့်ဝသည်။',
  room2Image: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=70',
  aboutTitle: 'Shwe San Eain အကြောင်း',
  aboutText: 'Shwe San Eain သည် တည်ငြိမ်မှု၊ အပန်းဖြေမရှိမှုနှင့် ကြင်နာတတ်သော ဝန်ဆောင်မှုကို ဖန်တီးထားသည့် ဧည့်ခန်းတစ်ခုဖြစ်သည်။ သင်၏ နေအိမ်တည်းခိုမှုကို ကိုက်စပ်အောင် ပြင်ဆင်နိုင်ပါသည်။',
  galleryImage1: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=70',
  galleryImage2: 'https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&w=900&q=70',
  galleryImage3: 'https://images.unsplash.com/photo-1519710164239-da123dc03ef4?auto=format&fit=crop&w=900&q=70',
  scrollImage1: 'https://images.unsplash.com/photo-1494526585095-c41746248156?auto=format&fit=crop&w=900&q=70',
  scrollImage2: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=70',
  scrollImage3: 'https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?auto=format&fit=crop&w=900&q=70',
  scrollImage4: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=900&q=70',
  contactEmail: 'booking@shwesaneain.com',
  contactPhone: '+09 450031922 , 042 2029255',
  contactLocation: 'F-51, Kin Ma Linn Kyun Road, Pathein City',
  logoImage: '',
  footerText: 'Shwe San Eain ဧည့်ခန်း — အပူလောင်သော အနီရောင် ကြိုဆိုမှုနှင့်အတူ အဆင်ပြေမှု။'
};

function parseCookies(req) {
  const cookieHeader = req.headers.cookie || '';
  return cookieHeader.split(';').reduce((cookies, cookiePair) => {
    const [name, ...rest] = cookiePair.trim().split('=');
    if (!name) return cookies;
    cookies[name] = rest.join('=');
    return cookies;
  }, {});
}

function isAuthenticated(req) {
  const cookies = parseCookies(req);
  return cookies.adminAuth === '1';
}

function loadSettings() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch (error) {
    return { ...DEFAULT_SETTINGS };
  }
}

function saveSettings(settings) {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(settings, null, 2), 'utf8');
}

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use('/public', express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(UPLOAD_DIR));

app.get('/api/settings', (req, res) => {
  res.json(loadSettings());
});

app.get('/', (req, res) => {
  const settings = loadSettings();
  res.send(renderHome(settings));
});

app.get('/admin', (req, res) => {
  if (!isAuthenticated(req)) {
    const error = req.query.error ? 'Invalid password, please try again.' : '';
    return res.send(renderAdminLogin(error));
  }

  const settings = loadSettings();
  const message = req.query.saved ? 'ချိန်ညှိချက်များကို အောင်မြင်စွာ သိမ်းဆည်းပြီးပါပြီ။' : '';
  res.send(renderAdmin(settings, message));
});

app.post('/admin/login', (req, res) => {
  const password = req.body.password || '';
  if (password === ADMIN_PASSWORD) {
    res.cookie('adminAuth', '1', { httpOnly: true, path: '/' });
    return res.redirect('/admin');
  }
  res.send(renderAdminLogin('Invalid password, please try again.'));
});

function deleteLocalUpload(filePath) {
  if (!filePath || typeof filePath !== 'string') return;
  if (!filePath.startsWith('/uploads/')) return;
  const absolutePath = path.join(__dirname, filePath.replace(/^\//, ''));
  try {
    if (fs.existsSync(absolutePath)) {
      fs.unlinkSync(absolutePath);
    }
  } catch (error) {
    console.warn('Failed to delete old upload:', absolutePath, error.message);
  }
}

function getUploadedPath(req, fieldName, currentValue) {
  const uploaded = req.files && req.files[fieldName] && req.files[fieldName][0];
  if (!uploaded) return currentValue;

  if (currentValue && currentValue !== `/uploads/${uploaded.filename}`) {
    deleteLocalUpload(currentValue);
  }

  return `/uploads/${uploaded.filename}`;
}

app.post('/admin/save', upload.fields([
  { name: 'logoImage', maxCount: 1 },
  { name: 'heroImage', maxCount: 1 },
  { name: 'room1Image', maxCount: 1 },
  { name: 'room2Image', maxCount: 1 },
  { name: 'galleryImage1', maxCount: 1 },
  { name: 'galleryImage2', maxCount: 1 },
  { name: 'galleryImage3', maxCount: 1 },
  { name: 'scrollImage1', maxCount: 1 },
  { name: 'scrollImage2', maxCount: 1 },
  { name: 'scrollImage3', maxCount: 1 },
  { name: 'scrollImage4', maxCount: 1 }
]), (req, res) => {
  if (!isAuthenticated(req)) {
    return res.redirect('/admin?error=1');
  }

  const current = loadSettings();
  const updated = {
    siteName: req.body.siteName || current.siteName,
    accentColor: req.body.accentColor || current.accentColor,
    heroSubtitle: req.body.heroSubtitle || current.heroSubtitle,
    heroText: req.body.heroText || current.heroText,
    heroImage: getUploadedPath(req, 'heroImage', current.heroImage),
    room1Title: req.body.room1Title || current.room1Title,
    room1Text: req.body.room1Text || current.room1Text,
    room1Image: getUploadedPath(req, 'room1Image', current.room1Image),
    room2Title: req.body.room2Title || current.room2Title,
    room2Text: req.body.room2Text || current.room2Text,
    room2Image: getUploadedPath(req, 'room2Image', current.room2Image),
    aboutTitle: req.body.aboutTitle || current.aboutTitle,
    aboutText: req.body.aboutText || current.aboutText,
    galleryImage1: getUploadedPath(req, 'galleryImage1', current.galleryImage1),
    galleryImage2: getUploadedPath(req, 'galleryImage2', current.galleryImage2),
    galleryImage3: getUploadedPath(req, 'galleryImage3', current.galleryImage3),
    scrollImage1: getUploadedPath(req, 'scrollImage1', current.scrollImage1),
    scrollImage2: getUploadedPath(req, 'scrollImage2', current.scrollImage2),
    scrollImage3: getUploadedPath(req, 'scrollImage3', current.scrollImage3),
    scrollImage4: getUploadedPath(req, 'scrollImage4', current.scrollImage4),
    contactEmail: req.body.contactEmail || current.contactEmail,
    contactPhone: req.body.contactPhone || current.contactPhone,
    contactLocation: req.body.contactLocation || current.contactLocation,
    logoImage: getUploadedPath(req, 'logoImage', current.logoImage),
    footerText: req.body.footerText || current.footerText
  };

  saveSettings(updated);
  res.redirect('/admin?saved=1');
});

function renderHome(settings) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${settings.siteName}</title>
  <meta name="description" content="Book a comfortable stay at ${settings.siteName} in Pathein City." />
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/public/css/style.css" />
  <style>:root { --accent: ${settings.accentColor}; }</style>
</head>
<body>
  <header class="site-header">
    <div class="brand">
      ${settings.logoImage ? `<img class="brand-logo" src="${settings.logoImage}" alt="${settings.siteName} logo" />` : '<span class="brand-mark">S</span>'}
      <div>
        <h1>${settings.siteName}</h1>
        <p>${settings.heroSubtitle}</p>
      </div>
    </div>


    <button class="menu-toggle" type="button" aria-label="Open menu">
      <span></span>
      <span></span>
      <span></span>
    </button>

    <nav class="main-nav">
      <a href="#home">Home</a>
      <a href="#about">About</a>
      <a href="#rooms">Rooms</a>
      <a href="#gallery">Gallery</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>

  <div class="mobile-menu" id="mobileMenu">
    <a href="#home">Home</a>
    <a href="#about">About</a>
    <a href="#rooms">Rooms</a>
    <a href="#gallery">Gallery</a>
    <a href="#contact">Contact</a>
  </div>

  <section class="hero" id="home" style="background-image: linear-gradient(rgba(0,0,0,.3), rgba(0,0,0,.3)), url('${settings.heroImage}')">
    <div class="hero-copy">
      <p class="eyebrow">Guest House in Pathein City</p>
      <h2>${settings.siteName}</h2>
      <p>${settings.heroText}</p>
      <div class="hero-actions">
        <a class="button" href="#contact">Reserve Your Stay</a>
        <a class="button button-ghost" href="#rooms">Explore Rooms</a>
      </div>
    </div>
  </section>

  <main>
    <section class="intro" id="about">
      <div>
        <p class="eyebrow">Warm hospitality</p>
        <h2>${settings.aboutTitle}</h2>
        <p>${settings.aboutText}</p>
      </div>
      <div class="stat-grid" aria-label="Guest house highlights">
        <div class="stat">
          <strong>24h</strong>
          <span>Electricity</span>
        </div>
        <div class="stat">
          <strong>Wi-Fi</strong>
          <span>Included</span>
        </div>
        <div class="stat">
          <strong>City</strong>
          <span>Location</span>
        </div>
      </div>
    </section>

    <section class="rooms" id="rooms">
      <div class="section-heading">
        <h2>Rooms & Suites</h2>
        <p>Simple, fresh, and comfortable rooms prepared for easy stays, quick business trips, and relaxed family visits.</p>
      </div>
      <div class="card-grid">
        <article class="card">
          <img src="${settings.room1Image}" alt="${settings.room1Title}" />
          <div class="card-body">
            <h3>${settings.room1Title}</h3>
            <p>${settings.room1Text}</p>
            <ul class="amenities">
              <li>Aircon</li>
              <li>Wi-Fi</li>
              <li>Private Bath</li>
            </ul>
            <a class="button button-secondary" href="#contact">Book Now</a>
          </div>
        </article>
        <article class="card">
          <img src="${settings.room2Image}" alt="${settings.room2Title}" />
          <div class="card-body">
            <h3>${settings.room2Title}</h3>
            <p>${settings.room2Text}</p>
            <ul class="amenities">
              <li>TV</li>
              <li>24h Power</li>
              <li>Comfort Stay</li>
            </ul>
            <a class="button button-secondary" href="#contact">Book Now</a>
          </div>
        </article>
      </div>
    </section>

    <section class="experience" aria-label="Guest experience highlights">
      <article class="experience-card">
        <span>01</span>
        <h3>Easy Arrival</h3>
        <p>Clear location details and direct contact options make every booking simple from the first message.</p>
      </article>
      <article class="experience-card">
        <span>02</span>
        <h3>Prepared Rooms</h3>
        <p>Clean spaces, essential amenities, and practical comfort for guests who want a smooth stay.</p>
      </article>
      <article class="experience-card">
        <span>03</span>
        <h3>Local Care</h3>
        <p>A friendly guest house experience with attentive support before and during your visit.</p>
      </article>
    </section>

    <section class="gallery" id="gallery">
      <div class="section-heading">
        <h2>Gallery</h2>
        <p>A closer look at the rooms, spaces, and atmosphere guests can expect at Shwe San Eain.</p>
      </div>
      <div class="gallery-grid">
        <img src="${settings.galleryImage1}" alt="Gallery image 1" />
        <img src="${settings.galleryImage2}" alt="Gallery image 2" />
        <img src="${settings.galleryImage3}" alt="Gallery image 3" />
      </div>
    </section>

    <section class="scroll-gallery">
      <h2>Inside the Stay</h2>
      <div class="scroll-track">
        <div class="scroll-track-group">
          <img src="${settings.scrollImage1}" alt="Tour image 1" />
          <img src="${settings.scrollImage2}" alt="Tour image 2" />
          <img src="${settings.scrollImage3}" alt="Tour image 3" />
          <img src="${settings.scrollImage4}" alt="Tour image 4" />
        </div>
        <div class="scroll-track-group">
          <img src="${settings.scrollImage1}" alt="Tour image 1" />
          <img src="${settings.scrollImage2}" alt="Tour image 2" />
          <img src="${settings.scrollImage3}" alt="Tour image 3" />
          <img src="${settings.scrollImage4}" alt="Tour image 4" />
        </div>
      </div>
    </section>

    <section class="contact" id="contact">
      <div>
        <p class="eyebrow">Reservations</p>
        <h2>Book Directly</h2>
        <p>Email: <a href="mailto:${settings.contactEmail}">${settings.contactEmail}</a></p>
        <p>Phone: <a href="tel:${settings.contactPhone}">${settings.contactPhone}</a></p>
        <p>Address: ${settings.contactLocation}</p>
        <a class="button" href="mailto:${settings.contactEmail}">Send Booking Request</a>
      </div>
      <div class="contact-card">
        <h3>Planning a stay in Pathein?</h3>
        <p>Share your dates, room preference, and guest count. The team can respond with availability and booking details.</p>
      </div>
    </section>
  </main>

  <footer>
    <p>${settings.footerText}</p>
  </footer>
  <script src="/public/js/main.js"></script>
</body>
</html>`;
}

function renderAdminLogin(error) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin Login - Shwe San Eain</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/public/css/style.css" />
  <style>:root { --accent: #c02e2e; }</style>
</head>
<body class="admin-page">
  <header class="site-header admin-header">
    <div class="brand">
      <span class="brand-mark">A</span>
      <div>
        <h1>Admin Login</h1>
        <p>Enter the password to access the admin panel.</p>
      </div>
    </div>
  </header>

  <main class="admin-main">
    <section class="admin-form">
      <h2>Login</h2>
      ${error ? `<p class="saved-message">${error}</p>` : ''}
      <form action="/admin/login" method="POST">
        <label>Password
          <input type="password" name="password" />
        </label>
        <button type="submit" class="button">Login</button>
      </form>
    </section>
  </main>
</body>
</html>`;
}

function renderAdmin(settings, message) {
  const mark = settings.siteName === 'Shwe San Eain' ? `${settings.siteName}` : settings.siteName;

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Admin - ${settings.siteName}</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700;800;900&family=Playfair+Display:wght@700;800&display=swap" rel="stylesheet" />
  <link rel="stylesheet" href="/public/css/style.css" />
  <style>:root { --accent: ${settings.accentColor}; }</style>
</head>
<body class="admin-page">
  <header class="site-header admin-header">
    <div class="brand">
      <span class="brand-mark">A</span>
      <div>
        <h1>အုပ်ချုပ်ရေး ပန်နယ်</h1>
        <p>${mark} အတွက် မူလစာမျက်နှာ ဘာသာရပ် နှင့် ဒီဇိုင်းကို ပြင်ဆင်ပါ။</p>
      </div>
    </div>
    <nav><a href="/">ဆိုဒ် ကြည့်မည်</a></nav>
  </header>

  <main class="admin-main">
    <section class="admin-form">
      <h2>ဆိုဒ် ဆန့်ကျင်မှု</h2>
      ${message ? `<p class="saved-message">${message}</p>` : ''}
      <form action="/admin/save" method="POST" enctype="multipart/form-data" id="adminForm">
        <label>ဧည့်ခန်း အမည်
          <input type="text" name="siteName" value="${settings.siteName}" />
        </label>

        <label>အလှအပ အရောင်
          <input type="color" name="accentColor" value="${settings.accentColor}" />
        </label>

        <label>ရှေ့စာအုပ် ခေါင်းစဉ်
          <input type="text" name="heroSubtitle" value="${settings.heroSubtitle}" />
        </label>

        <label>ရှေ့စာအုပ် စာသား
          <textarea name="heroText">${settings.heroText}</textarea>
        </label>

        <label>Hero Image
          <input type="file" name="heroImage" accept="image/*" />
        </label>

        ${settings.heroImage ? `<img class="admin-image-preview" src="${settings.heroImage}" alt="Hero image preview" />` : ''}

        <label>Logo Image
          <input type="file" name="logoImage" accept="image/*" />
        </label>

        ${settings.logoImage ? `<img class="admin-image-preview" src="${settings.logoImage}" alt="Logo preview" />` : ''}

        <fieldset>
          <legend>အခန်း №1</legend>
          <label>ခေါင်းစဉ်<input type="text" name="room1Title" value="${settings.room1Title}" /></label>
          <label>ဖော်ပြချက်<textarea name="room1Text">${settings.room1Text}</textarea></label>
          <label>Image Upload<input type="file" name="room1Image" accept="image/*" /></label>
          ${settings.room1Image ? `<img class="admin-image-preview" src="${settings.room1Image}" alt="Room 1 preview" />` : ''}
        </fieldset>

        <fieldset>
          <legend>အခန်း №2</legend>
          <label>ခေါင်းစဉ်<input type="text" name="room2Title" value="${settings.room2Title}" /></label>
          <label>ဖော်ပြချက်<textarea name="room2Text">${settings.room2Text}</textarea></label>
          <label>Image Upload<input type="file" name="room2Image" accept="image/*" /></label>
          ${settings.room2Image ? `<img class="admin-image-preview" src="${settings.room2Image}" alt="Room 2 preview" />` : ''}
        </fieldset>

        <label>အကြောင်း ခေါင်းစဉ်
          <input type="text" name="aboutTitle" value="${settings.aboutTitle}" />
        </label>

        <label>အကြောင်း စာသား
          <textarea name="aboutText">${settings.aboutText}</textarea>
        </label>

        <fieldset>
          <legend>ဓာတ်ပုံပြခန်း</legend>
          <label>Image 1 Upload<input type="file" name="galleryImage1" accept="image/*" /></label>
          ${settings.galleryImage1 ? `<img class="admin-image-preview" src="${settings.galleryImage1}" alt="Gallery image 1 preview" />` : ''}
          <label>Image 2 Upload<input type="file" name="galleryImage2" accept="image/*" /></label>
          ${settings.galleryImage2 ? `<img class="admin-image-preview" src="${settings.galleryImage2}" alt="Gallery image 2 preview" />` : ''}
          <label>Image 3 Upload<input type="file" name="galleryImage3" accept="image/*" /></label>
          ${settings.galleryImage3 ? `<img class="admin-image-preview" src="${settings.galleryImage3}" alt="Gallery image 3 preview" />` : ''}
        </fieldset>

        <fieldset>
          <legend>ပြေးလမ်း ဓာတ်ပုံများ</legend>
          <label>Scroll Image 1<input type="file" name="scrollImage1" accept="image/*" /></label>
          ${settings.scrollImage1 ? `<img class="admin-image-preview" src="${settings.scrollImage1}" alt="Scroll image 1 preview" />` : ''}
          <label>Scroll Image 2<input type="file" name="scrollImage2" accept="image/*" /></label>
          ${settings.scrollImage2 ? `<img class="admin-image-preview" src="${settings.scrollImage2}" alt="Scroll image 2 preview" />` : ''}
          <label>Scroll Image 3<input type="file" name="scrollImage3" accept="image/*" /></label>
          ${settings.scrollImage3 ? `<img class="admin-image-preview" src="${settings.scrollImage3}" alt="Scroll image 3 preview" />` : ''}
          <label>Scroll Image 4<input type="file" name="scrollImage4" accept="image/*" /></label>
          ${settings.scrollImage4 ? `<img class="admin-image-preview" src="${settings.scrollImage4}" alt="Scroll image 4 preview" />` : ''}
        </fieldset>

        <label>အီးမေးလ်
          <input type="email" name="contactEmail" value="${settings.contactEmail}" />
        </label>

        <label>ဖုန်းနံပါတ်
          <input type="text" name="contactPhone" value="${settings.contactPhone}" />
        </label>

        <label>လိပ်စာ
          <input type="text" name="contactLocation" value="${settings.contactLocation}" />
        </label>

        <label>ခြေထောက်စာသား
          <input type="text" name="footerText" value="${settings.footerText}" />
        </label>

        <button type="submit" class="button">သိမ်းဆည်းမည်</button>
      </form>
    </section>

    <section class="admin-preview">
      <h2>တိုက်ရိုက် ကြည့်ရှုခြင်း</h2>
      <div class="preview-card" id="previewCard">
        <h3>${settings.siteName}</h3>
        <p>${settings.heroSubtitle}</p>
        <div class="preview-images">
          <img src="${settings.heroImage}" alt="ရှေ့စာအုပ် မျက်နှာပြင်" />
          <img src="${settings.room1Image}" alt="အခန်း ကြည့်ရှုမှု" />
          <img src="${settings.room2Image}" alt="အခန်း ကြည့်ရှုမှု" />
        </div>
      </div>
    </section>
  </main>

  <script src="/public/js/admin.js"></script>
</body>
</html>`;
}

app.listen(PORT, () => {
  console.log(`Shwe San Eain booking site is running at http://localhost:${PORT}`);
});
