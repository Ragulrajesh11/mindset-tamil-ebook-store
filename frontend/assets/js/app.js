(function () {
  let cachedEbooks = [];
  let selectedEdition = 'ta';

  async function fetchEbooks() {
    if (cachedEbooks.length) return cachedEbooks;
    try {
      const res = await fetch('/api/ebooks');
      const data = await res.json();
      if (data.success && Array.isArray(data.ebooks)) {
        cachedEbooks = data.ebooks;
      }
    } catch (e) {
      console.warn('Could not fetch ebooks from API:', e);
    }
    return cachedEbooks;
  }

  function renderDynamicEbookViews(lang) {
    if (!cachedEbooks.length) return;
    const book = cachedEbooks[0];
    const isTa = lang === 'ta';

    document.querySelectorAll('[data-book-title]').forEach((el) => {
      el.textContent = isTa ? book.titleTa : book.titleEn;
    });
    document.querySelectorAll('[data-book-subtitle]').forEach((el) => {
      el.textContent = isTa ? book.subtitleTa : book.subtitleEn;
    });
    document.querySelectorAll('[data-book-short]').forEach((el) => {
      el.textContent = isTa ? book.shortDescTa : book.shortDescEn;
    });
    document.querySelectorAll('[data-book-desc]').forEach((el) => {
      el.textContent = isTa ? book.descriptionTa : book.descriptionEn;
    });
    document.querySelectorAll('[data-book-price]').forEach((el) => {
      el.textContent = `₹${book.priceInr}`;
    });
    document.querySelectorAll('[data-book-amount-num]').forEach((el) => {
      el.textContent = String(book.priceInr);
    });
    document.querySelectorAll('[data-book-original-price]').forEach((el) => {
      el.textContent = `₹${book.originalPriceInr || 199}`;
    });

    const coverTargetLang = document.getElementById('editionSelector') ? selectedEdition : lang;
    document.querySelectorAll('[data-book-cover]').forEach((img) => {
      img.src = coverTargetLang === 'ta' ? book.coverTaUrl : book.coverEnUrl;
      img.alt = coverTargetLang === 'ta' ? book.titleTa : book.titleEn;
    });

    const benefitsList = document.getElementById('bookBenefitsList');
    if (benefitsList) {
      const items = isTa ? book.benefitsTa : book.benefitsEn;
      benefitsList.innerHTML = items.map((item) => `<li>${item}</li>`).join('');
    }

    const chaptersList = document.getElementById('bookChaptersList');
    if (chaptersList) {
      const chapters = isTa ? book.chaptersTa : book.chaptersEn;
      chaptersList.innerHTML = chapters.map((ch) => `<li>${ch}</li>`).join('');
    }
  }

  function initEditionSelector() {
    const selector = document.getElementById('editionSelector');
    if (!selector) return;

    const params = new URLSearchParams(window.location.search);
    const initialEdition = params.get('edition');
    if (initialEdition === 'ta' || initialEdition === 'en') {
      selectedEdition = initialEdition;
    } else {
      selectedEdition = window.MindsetI18n.getLang();
    }

    function updateSelectionUI() {
      selector.querySelectorAll('[data-edition]').forEach((btn) => {
        btn.classList.toggle('selected', btn.getAttribute('data-edition') === selectedEdition);
      });
      const hiddenInput = document.getElementById('selectedEditionInput');
      if (hiddenInput) hiddenInput.value = selectedEdition;
      renderDynamicEbookViews(window.MindsetI18n.getLang());
    }

    selector.querySelectorAll('[data-edition]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedEdition = btn.getAttribute('data-edition');
        updateSelectionUI();
      });
    });

    updateSelectionUI();
  }

  function initCheckoutForm() {
    const form = document.getElementById('ebookCheckoutForm');
    if (!form) return;

    const alertBox = document.getElementById('checkoutAlert');
    const payBtn = document.getElementById('payNowBtn');

    function showError(msg) {
      alertBox.textContent = msg;
      alertBox.className = 'alert alert-error show';
    }

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.className = 'alert';

      if (!cachedEbooks.length) await fetchEbooks();
      const book = cachedEbooks[0] || { slug: 'change-yourself-30-day-journey' };

      const customerName = document.getElementById('customerName').value.trim();
      const customerEmail = document.getElementById('customerEmail').value.trim();
      const customerPhone = document.getElementById('customerPhone').value.trim();

      payBtn.disabled = true;
      const originalBtnHtml = payBtn.innerHTML;
      payBtn.textContent = selectedEdition === 'ta' ? 'கட்டணம் தயாராகிறது...' : 'Preparing Secure Checkout...';

      try {
        const orderRes = await fetch('/api/payments/create-order', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ebookSlug: book.slug,
            language: selectedEdition,
            customerName,
            customerEmail,
            customerPhone
          })
        });

        const orderData = await orderRes.json();
        if (!orderRes.ok || !orderData.success) {
          throw new Error(orderData.message || 'Could not create Razorpay order.');
        }

        if (typeof window.Razorpay === 'undefined') {
          throw new Error('Razorpay Checkout SDK failed to load. Please check your internet connection.');
        }

        const options = {
          key: orderData.keyId,
          amount: orderData.amountPaise,
          currency: orderData.currency,
          name: selectedEdition === 'ta' ? 'மைண்ட்செட் தமிழ்' : 'Mindset Tamil',
          description: orderData.ebookTitle,
          image: selectedEdition === 'ta'
            ? `${window.location.origin}/assets/images/logo-tamil.png`
            : `${window.location.origin}/assets/images/logo-english.png`,
          order_id: orderData.razorpayOrderId,
          prefill: orderData.prefill,
          notes: {
            orderNumber: orderData.orderNumber,
            edition: selectedEdition
          },
          theme: { color: '#0B1B3B' },
          handler: async function (response) {
            try {
              const verifyRes = await fetch('/api/payments/verify', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: response.razorpay_order_id,
                  razorpay_payment_id: response.razorpay_payment_id,
                  razorpay_signature: response.razorpay_signature
                })
              });
              const verifyData = await verifyRes.json();
              if (!verifyRes.ok || !verifyData.success) {
                window.location.href = `/payment-failed.html?order=${encodeURIComponent(orderData.orderNumber)}&reason=${encodeURIComponent(verifyData.message || 'Verification failed')}`;
                return;
              }
              sessionStorage.setItem('mt_last_order', JSON.stringify(verifyData));
              window.location.href = `/order-success.html?order=${encodeURIComponent(verifyData.orderNumber)}&lang=${verifyData.language}`;
            } catch (err) {
              window.location.href = `/payment-failed.html?order=${encodeURIComponent(orderData.orderNumber)}&reason=NetworkError`;
            }
          },
          modal: {
            ondismiss: async function () {
              await fetch('/api/payments/failed', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                  razorpay_order_id: orderData.razorpayOrderId,
                  reason: 'Checkout popup closed by user'
                })
              });
              payBtn.disabled = false;
              payBtn.innerHTML = originalBtnHtml;
            }
          }
        };

        const rzp = new window.Razorpay(options);
        rzp.on('payment.failed', async function (failResp) {
          const reason = failResp.error?.description || 'Payment declined';
          await fetch('/api/payments/failed', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ razorpay_order_id: orderData.razorpayOrderId, reason })
          });
          window.location.href = `/payment-failed.html?order=${encodeURIComponent(orderData.orderNumber)}&reason=${encodeURIComponent(reason)}`;
        });
        rzp.open();
      } catch (err) {
        showError(err.message);
        payBtn.disabled = false;
        payBtn.innerHTML = originalBtnHtml;
      }
    });
  }

  function initOrderSuccessPage() {
    const container = document.getElementById('orderSuccessDetails');
    if (!container) return;

    const raw = sessionStorage.getItem('mt_last_order');
    const params = new URLSearchParams(window.location.search);
    const orderParam = params.get('order');

    if (!raw) {
      if (orderParam) {
        window.location.href = `/download.html?order=${encodeURIComponent(orderParam)}`;
      }
      return;
    }

    const order = JSON.parse(raw);
    document.getElementById('succOrderNo').textContent = order.orderNumber;
    document.getElementById('succPaymentId').textContent = order.razorpayPaymentId || '-';
    document.getElementById('succBookTitle').textContent = order.ebookTitle;
    document.getElementById('succEdition').textContent =
      order.language === 'ta' ? 'தமிழ் (Tamil PDF)' : 'English (PDF)';
    document.getElementById('succEmail').textContent = order.customerEmail;
    document.getElementById('succAmount').textContent = `₹${order.amountInr}`;

    const dlBtn = document.getElementById('succDownloadBtn');
    dlBtn.href = order.downloadUrl;
  }

  function initPaymentFailedPage() {
    const container = document.getElementById('paymentFailedDetails');
    if (!container) return;
    const params = new URLSearchParams(window.location.search);
    const orderNo = params.get('order') || '-';
    const reason = params.get('reason') || 'Payment cancelled or declined';
    document.getElementById('failOrderNo').textContent = orderNo;
    document.getElementById('failReasonText').textContent = reason;
  }

  function initRenewDownloadPage() {
    const form = document.getElementById('renewLinkForm');
    if (!form) return;

    const params = new URLSearchParams(window.location.search);
    if (params.get('order')) {
      document.getElementById('renewOrderNumber').value = params.get('order');
    }

    const alertBox = document.getElementById('renewAlert');
    const resultCard = document.getElementById('renewedResultCard');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.className = 'alert';
      resultCard.style.display = 'none';

      const orderNumber = document.getElementById('renewOrderNumber').value.trim();
      const customerEmail = document.getElementById('renewCustomerEmail').value.trim();

      try {
        const res = await fetch('/api/downloads/renew', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderNumber, customerEmail })
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
          alertBox.textContent = data.message || 'Unable to verify order.';
          alertBox.className = 'alert alert-error show';
          return;
        }
        document.getElementById('renewedBookTitle').textContent = data.ebookTitle;
        document.getElementById('renewedEdition').textContent =
          data.language === 'ta' ? 'தமிழ் (Tamil PDF)' : 'English (PDF)';
        document.getElementById('renewedDownloadBtn').href = data.downloadUrl;
        resultCard.style.display = 'block';
      } catch (err) {
        alertBox.textContent = 'Network error. Please try again.';
        alertBox.className = 'alert alert-error show';
      }
    });
  }

  function initContactPage() {
    const form = document.getElementById('contactSupportForm');
    if (!form) return;
    const alertBox = document.getElementById('contactAlert');

    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      alertBox.className = 'alert';
      const payload = {
        name: document.getElementById('contactName').value.trim(),
        email: document.getElementById('contactEmail').value.trim(),
        subject: document.getElementById('contactSubject').value.trim(),
        message: document.getElementById('contactMessage').value.trim(),
        language: window.MindsetI18n.getLang()
      };
      try {
        const res = await fetch('/api/contact', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        const data = await res.json();
        alertBox.textContent = data.message;
        alertBox.className = `alert ${data.success ? 'alert-success' : 'alert-error'} show`;
        if (data.success) form.reset();
      } catch (err) {
        alertBox.textContent = 'Failed to send message. Please email hello.mindsettamil@gmail.com directly.';
        alertBox.className = 'alert alert-error show';
      }
    });
  }

  document.addEventListener('DOMContentLoaded', async () => {
    const menuBtn = document.getElementById('mobileMenuBtn');
    const nav = document.getElementById('mainNav');
    if (menuBtn && nav) {
      menuBtn.addEventListener('click', () => nav.classList.toggle('open'));
    }

    document.querySelectorAll('.faq-question').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.closest('.faq-item').classList.toggle('open');
      });
    });

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add('visible');
        });
      },
      { threshold: 0.1 }
    );
    document.querySelectorAll('.reveal').forEach((el) => observer.observe(el));

    await fetchEbooks();
    renderDynamicEbookViews(window.MindsetI18n.getLang());
    initEditionSelector();
    initCheckoutForm();
    initOrderSuccessPage();
    initPaymentFailedPage();
    initRenewDownloadPage();
    initContactPage();

    window.addEventListener('mindset:languageChanged', (e) => {
      renderDynamicEbookViews(e.detail.lang);
    });
  });
})();
