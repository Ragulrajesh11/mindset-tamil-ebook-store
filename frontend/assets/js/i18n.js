(function () {
  const STORAGE_KEY = 'mt_lang';

  const TRANSLATIONS = {
    ta: {
      ribbonBadge: 'புதிய வெளியீடு',
      ribbonText: '30 நாள் மாற்றப் பயணம் — தமிழ் & ஆங்கில மின்புத்தகங்கள் ₹99 மட்டுமே!',
      navHome: 'முகப்பு',
      navStore: 'மின்புத்தகங்கள்',
      navAbout: 'எங்களைப் பற்றி',
      navFaq: 'கேள்வி-பதில்',
      navContact: 'தொடர்புக்கு',
      navDownload: 'பதிவிறக்கம்',
      heroEyebrow: 'மைண்ட்செட் தமிழ் • சுயமுன்னேற்றப் பதிப்பகம்',
      heroHeadline: 'உங்கள் எண்ணங்களை மாற்றுங்கள். உங்கள் வாழ்க்கையை மாற்றுங்கள்.',
      heroSub:
        'தன்னம்பிக்கை, நல்ல பழக்கங்கள், மன உறுதி மற்றும் ஒழுக்கத்தை உங்கள் அன்றாட வாழ்க்கையில் உருவாக்கும் நடைமுறை வழிகாட்டி மின்புத்தகங்கள்.',
      ctaExplore: 'மின்புத்தகங்களைப் பார்க்க',
      ctaBuyNow: 'இப்போதே வாங்குங்கள் – ₹99',
      trustSecure: 'பாதுகாப்பான Razorpay கட்டணம்',
      trustInstant: 'உடனடி PDF பதிவிறக்கம்',
      trustLanguage: 'தனித்தனி தமிழ் & ஆங்கிலப் பதிப்புகள்',
      featuredKicker: 'சிறப்பு மின்புத்தகம்',
      featuredHeading: 'உங்கள் வாழ்க்கையை மாற்றும் 30 நாள் பயணம்',
      benefitsKicker: 'வாசிப்பின் நன்மைகள்',
      benefitsHeading: 'எங்கள் மின்புத்தகங்கள் உங்களுக்கு எவ்வாறு உதவும்?',
      whyKicker: 'ஏன் மைண்ட்செட் தமிழ்?',
      whyHeading: 'நம்பகமான, எளிய மற்றும் நடைமுறைக்கேற்ற வழிகாட்டுதல்',
      reviewsKicker: 'வாசகர் கருத்துகள் (மாதிரி முன்னோட்டம்)',
      reviewsHeading: 'எங்கள் வாசகர்களின் அனுபவங்கள்',
      reviewsNotice: 'குறிப்பு: உண்மையான வாசகர் விமர்சனங்கள் சேர்க்கப்படும் வரை கீழே உள்ளவை மாதிரி வடிவமைப்பாகக் காட்டப்பட்டுள்ளன.',
      faqKicker: 'அடிக்கடி கேட்கப்படும் கேள்விகள்',
      faqHeading: 'உங்கள் சந்தேகங்களுக்கான தெளிவான பதில்கள்',
      viewAllFaqs: 'அனைத்து கேள்விகளையும் பார்க்க',
      editionTaLabel: 'தமிழ் பதிப்பு (Tamil PDF)',
      editionTaSub: '30 பக்கங்கள் • உடனடி பதிவிறக்கம்',
      editionEnLabel: 'ஆங்கிலப் பதிப்பு (English PDF)',
      editionEnSub: '30 பக்கங்கள் • உடனடி பதிவிறக்கம்',
      selectEdition: 'மொழிப் பதிப்பைத் தேர்ந்தெடுக்கவும்',
      checkoutHeading: 'பாதுகாப்பான ஆர்டர் விவரங்கள்',
      labelName: 'உங்கள் முழுப் பெயர் *',
      labelEmail: 'மின்னஞ்சல் முகவரி (PDF இணைப்பு அனுப்பப்படும்) *',
      labelPhone: 'தொலைபேசி எண் (விருப்பத்திற்குரியது)',
      payBtnPrefix: 'பாதுகாப்பாகச் செலுத்துங்கள் ₹',
      secureNote: '100% பாதுகாப்பான Razorpay கட்டணம் • கட்டணம் முடிந்தவுடன் PDF இணைப்பு உடனடியாகக் கிடைக்கும்.',
      chaptersTitle: 'உள்ளடக்கம் / அத்தியாயங்கள்',
      keyBenefitsTitle: 'முக்கியப் பயன்கள்',
      footerDesc: 'தமிழ் வாசகர்கள், மாணவர்கள் மற்றும் இளைஞர்களின் தன்னம்பிக்கை, ஒழுக்கம் மற்றும் மனவளர்ச்சிக்கான டிஜிட்டல் மின்புத்தகத் தளம்.',
      footerQuick: 'விரைவு இணைப்புகள்',
      footerLegal: 'கொள்கைகள் & விதிமுறைகள்',
      footerSupport: 'வாடிக்கையாளர் சேவை',
      linkPrivacy: 'தனியுரிமைக் கொள்கை',
      linkTerms: 'விதிமுறைகள் மற்றும் நிபந்தனைகள்',
      linkRefund: 'பணம் திரும்பப் பெறும் கொள்கை',
      copyright: '© 2026 மைண்ட்செட் தமிழ் (Mindset Tamil). அனைத்து உரிமைகளும் பாதுகாக்கப்பட்டவை.'
    },
    en: {
      ribbonBadge: 'NEW RELEASE',
      ribbonText: 'The 30-Day Transformation Journey — Tamil & English Editions at ₹99!',
      navHome: 'Home',
      navStore: 'All Ebooks',
      navAbout: 'About Us',
      navFaq: 'FAQ',
      navContact: 'Contact Us',
      navDownload: 'Download',
      heroEyebrow: 'MINDSET TAMIL • DIGITAL SELF-DEVELOPMENT',
      heroHeadline: 'Transform Your Mind. Transform Your Life.',
      heroSub:
        'Practical, editorial-grade self-development ebooks designed for students, young professionals, and lifelong learners building confidence, discipline, and clarity.',
      ctaExplore: 'Explore Ebooks',
      ctaBuyNow: 'Buy Now – ₹99',
      trustSecure: 'Verified Razorpay Checkout',
      trustInstant: 'Instant PDF Delivery',
      trustLanguage: 'Separate Tamil & English Editions',
      featuredKicker: 'FEATURED EBOOK',
      featuredHeading: 'Your 30-Day Journey to Lasting Personal Change',
      benefitsKicker: 'READER BENEFITS',
      benefitsHeading: 'What You Will Gain From Our Ebooks',
      whyKicker: 'WHY CHOOSE MINDSET TAMIL',
      whyHeading: 'Focused, Practical Wisdom Without Fluff',
      reviewsKicker: 'READER TESTIMONIALS (SAMPLE PLACEHOLDERS)',
      reviewsHeading: 'What Readers Say',
      reviewsNotice: 'Disclosure: Sample placeholder testimonials are displayed below until verified customer reviews are published.',
      faqKicker: 'FREQUENTLY ASKED QUESTIONS',
      faqHeading: 'Everything You Need to Know',
      viewAllFaqs: 'View All FAQs',
      editionTaLabel: 'Tamil Edition (தமிழ் PDF)',
      editionTaSub: '30 Pages • Instant Download',
      editionEnLabel: 'English Edition (English PDF)',
      editionEnSub: '30 Pages • Instant Download',
      selectEdition: 'Select Your Preferred Language Edition',
      checkoutHeading: 'Complete Your Order',
      labelName: 'Full Name *',
      labelEmail: 'Email Address (For Receipt & PDF Link) *',
      labelPhone: 'Phone Number (Optional)',
      payBtnPrefix: 'Pay Securely ₹',
      secureNote: '256-bit SSL & Razorpay verified payment • Instant access to your selected PDF edition.',
      chaptersTitle: 'Table of Contents / Chapters',
      keyBenefitsTitle: 'Key Benefits',
      footerDesc: 'A dedicated self-development ebook platform empowering Tamil-speaking readers, students, and professionals with actionable mindset guides.',
      footerQuick: 'Quick Links',
      footerLegal: 'Policies & Legal',
      footerSupport: 'Customer Support',
      linkPrivacy: 'Privacy Policy',
      linkTerms: 'Terms & Conditions',
      linkRefund: 'Refund Policy',
      copyright: '© 2026 Mindset Tamil. All rights reserved.'
    }
  };

  function getLang() {
    const urlParams = new URLSearchParams(window.location.search);
    const urlLang = urlParams.get('lang');
    if (urlLang === 'ta' || urlLang === 'en') {
      localStorage.setItem(STORAGE_KEY, urlLang);
      return urlLang;
    }
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'en' ? 'en' : 'ta';
  }

  function applyLanguage(lang) {
    const activeLang = lang === 'en' ? 'en' : 'ta';
    localStorage.setItem(STORAGE_KEY, activeLang);
    document.documentElement.setAttribute('lang', activeLang);

    const logoSrc =
      activeLang === 'ta'
        ? '/assets/images/logo-tamil.png'
        : '/assets/images/logo-english.png';
    const logoAlt = activeLang === 'ta' ? 'மைண்ட்செட் தமிழ்' : 'Mindset Tamil';
    const faviconSrc =
      activeLang === 'ta'
        ? '/assets/images/favicon-tamil.png'
        : '/assets/images/favicon-english.png';

    document.querySelectorAll('[data-brand-logo]').forEach((img) => {
      img.src = logoSrc;
      img.alt = logoAlt;
    });

    const fav = document.querySelector('link[rel="icon"]');
    if (fav) fav.href = faviconSrc;

    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-set-lang') === activeLang);
    });

    const dict = TRANSLATIONS[activeLang];
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.getAttribute('data-i18n');
      if (dict[key]) el.textContent = dict[key];
    });

    document.querySelectorAll('[data-lang-block]').forEach((block) => {
      block.style.display = block.getAttribute('data-lang-block') === activeLang ? '' : 'none';
    });

    window.dispatchEvent(new CustomEvent('mindset:languageChanged', { detail: { lang: activeLang } }));
  }

  window.MindsetI18n = {
    getLang,
    applyLanguage,
    t: (key) => (TRANSLATIONS[getLang()] || TRANSLATIONS.ta)[key] || key
  };

  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      btn.addEventListener('click', () => applyLanguage(btn.getAttribute('data-set-lang')));
    });
    applyLanguage(getLang());
  });
})();
