require('dotenv').config({ path: require('path').join(__dirname, '../../../.env') });
const connectDB = require('../config/db');
const Admin = require('../models/Admin');
const Ebook = require('../models/Ebook');

async function seedDatabase(closeAfter = true) {
  await connectDB();

  const adminEmail = (process.env.ADMIN_EMAIL || 'hello.mindsettamil@gmail.com').trim().toLowerCase();
  const adminPassword = process.env.ADMIN_PASSWORD || 'ChangeThisStrongAdminPassword@2026';

  const existingAdmin = await Admin.findOne({ email: adminEmail });
  if (!existingAdmin) {
    const passwordHash = await Admin.hashPassword(adminPassword);
    await Admin.create({
      name: 'Mindset Tamil Admin',
      email: adminEmail,
      passwordHash
    });
    console.log(`[SEED] Created admin user: ${adminEmail}`);
  } else {
    console.log(`[SEED] Admin already exists: ${adminEmail}`);
  }

  const slug = 'change-yourself-30-day-journey';
  const existingBook = await Ebook.findOne({ slug });

  const defaultBookData = {
    slug,
    titleTa: 'உன்னை நீ மாற்று – உங்கள் வாழ்க்கையில் புதிய மாற்றத்தை உருவாக்கும் 30 நாள் பயணம்',
    titleEn: 'Change Yourself – A 30-Day Journey to Transform Your Life',
    subtitleTa: 'உங்கள் வாழ்க்கையை மாற்றும் முதல் படி உங்களிடமிருந்தே தொடங்குகிறது!',
    subtitleEn: 'The first step to changing your life begins with you!',
    shortDescTa: 'தன்னம்பிக்கை, நல்ல பழக்கங்கள், மன உறுதி மற்றும் ஒழுக்கத்தை 30 நாட்களில் உருவாக்கும் நடைமுறை வழிகாட்டி.',
    shortDescEn: 'A practical 30-day workbook and guide to build self-confidence, good habits, mental strength, and daily discipline.',
    descriptionTa:
      'வாழ்க்கையில் பெரிய மாற்றங்களை உருவாக்க ஒரே நாளில் எல்லாம் மாற வேண்டியதில்லை; தினமும் எடுக்கும் சிறிய, உறுதியான படிகளே போதும். "உன்னை நீ மாற்று" என்ற இந்த 30 பக்க மின்புத்தகம், தேவையற்ற சிந்தனைகளைக் குறைத்து, தள்ளிப்போடும் பழக்கத்தை மாற்றி, தன்னம்பிக்கையையும் ஒழுக்கத்தையும் வளர்க்கும் 15 முக்கிய அத்தியாயங்களையும், வாராந்திரப் பயிற்சிகளுடன் கூடிய 30 நாள் செயல் திட்டத்தையும் வழங்குகிறது.',
    descriptionEn:
      'Real transformation does not require changing everything overnight—it begins with one small, consistent step every day. "Change Yourself" is a 30-page practical guide featuring 15 core mindset chapters, daily reflection prompts, a Personal Growth Plan worksheet, and a structured 30-Day Transformation Journey across four focused weeks.',
    priceInr: 99,
    originalPriceInr: 199,
    pagesCount: 30,
    authorTa: 'மைண்ட்செட் தமிழ்',
    authorEn: 'Mindset Tamil',
    coverTaUrl: '/assets/images/cover-tamil.png',
    coverEnUrl: '/assets/images/cover-english.png',
    benefitsTa: [
      'தன்னம்பிக்கை மற்றும் சுயமரியாதையை வளர்க்கும் தினசரிப் பயிற்சிகள்',
      'தள்ளிப்போடும் பழக்கத்தை (Procrastination) உடைத்து செயலில் இறங்கும் எளிய முறைகள்',
      'தேவையற்ற சிந்தனைகள் மற்றும் ஒப்பீடுகளிலிருந்து விடுபட்டு மன அமைதி பெறுதல்',
      '4 வாரங்களுக்கான படிப்படியான 30 நாள் மாற்றப் பயணம் & தினசரி சுயமதிப்பீட்டுப் பதிவு'
    ],
    benefitsEn: [
      'Practical daily mirror and reflection exercises to build lasting self-confidence',
      'Actionable steps to break procrastination and practise consistent discipline',
      'Clear mental frameworks to reduce overthinking and stop comparing yourself with others',
      'Complete 4-week 30-Day Transformation Journey checklist & Daily Self-Assessment log'
    ],
    chaptersTa: [
      '1. உங்கள் வாழ்க்கை உங்கள் கையில்',
      '2. உங்களை நம்புங்கள்',
      '3. உங்கள் மதிப்பை அறிந்துகொள்ளுங்கள்',
      '4. தேவையற்ற சிந்தனைகளைக் குறையுங்கள்',
      '5. ஒழுக்கத்தைக் கடைப்பிடியுங்கள்',
      '6. தள்ளிப்போடும் பழக்கத்தை மாற்றுங்கள்',
      '7. நல்ல பழக்கங்களை உருவாக்குங்கள்',
      '8. நேர்மறையாகச் சிந்தியுங்கள்',
      '9. தோல்வியிலிருந்து கற்றுக்கொள்ளுங்கள்',
      '10. உங்கள் நேரத்தை மதியுங்கள்',
      '11. நல்ல சூழலைத் தேர்ந்தெடுங்கள்',
      '12. உங்கள் இலக்குகளை அமைத்துக்கொள்ளுங்கள்',
      '13. உங்களை நீங்களே நேசியுங்கள்',
      '14. மற்றவர்களுடன் ஒப்பிடுவதை நிறுத்துங்கள்',
      '15. உங்கள் வாழ்க்கைக்குப் பொறுப்பேற்றுக்கொள்ளுங்கள்',
      'பயிற்சிப் பகுதி: உங்கள் வளர்ச்சிக்கான திட்டம் & 30 நாள் மாற்றப் பயணம்'
    ],
    chaptersEn: [
      '1. Your Life Is in Your Hands',
      '2. Believe in Yourself',
      '3. Know Your Worth',
      '4. Reduce Unnecessary Thoughts',
      '5. Practise Discipline',
      '6. Break the Habit of Procrastination',
      '7. Build Good Habits',
      '8. Think Positively',
      '9. Learn from Failure',
      '10. Value Your Time',
      '11. Choose a Good Environment',
      '12. Set Your Goals',
      '13. Love Yourself',
      '14. Stop Comparing Yourself with Others',
      '15. Take Responsibility for Your Life',
      'Workbook: Your Personal Growth Plan & The 30-Day Transformation Journey'
    ],
    pdfFileTa: 'unai-nee-maattru-ta.pdf',
    pdfFileEn: 'change-yourself-en.pdf',
    isFeatured: true,
    isActive: true
  };

  if (!existingBook) {
    await Ebook.create(defaultBookData);
    console.log(`[SEED] Seeded flagship ebook: ${slug}`);
  } else {
    console.log(`[SEED] Ebook already exists: ${slug}`);
  }

  if (closeAfter) {
    process.exit(0);
  }
}

if (require.main === module) {
  seedDatabase(true);
}

module.exports = { seedDatabase };
