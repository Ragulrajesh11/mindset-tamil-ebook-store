const nodemailer = require('nodemailer');

function getTransporter() {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '465', 10),
    secure: process.env.SMTP_SECURE !== 'false',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS
    }
  });
}

function wrapEmailLayout({ lang, logoUrl, preheader, heading, bodyHtml, footerNote }) {
  const isTa = lang === 'ta';
  const brandName = isTa ? 'மைண்ட்செட் தமிழ்' : 'Mindset Tamil';
  const tagline = isTa
    ? 'உங்கள் எண்ணங்களை மாற்றுங்கள். உங்கள் வாழ்க்கையை மாற்றுங்கள்.'
    : 'Transform Your Mind. Transform Your Life.';
  const fontFamily = isTa
    ? "'Noto Sans Tamil', Arial, sans-serif"
    : "'Poppins', 'Montserrat', Arial, sans-serif";

  return `<!DOCTYPE html>
<html lang="${lang}">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#FFFDF7;font-family:${fontFamily};color:#0B1B3B;">
  <span style="display:none;max-height:0;overflow:hidden;">${preheader}</span>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#FFFDF7;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" style="max-width:600px;width:100%;background:#FFFFFF;border-radius:16px;border:1px solid #E6DEC8;overflow:hidden;box-shadow:0 8px 24px rgba(11,27,59,0.06);">
          <tr>
            <td align="center" style="background:#FFFFFF;padding:28px 24px 16px;border-bottom:3px solid #D4AF37;">
              <img src="${logoUrl}" alt="${brandName}" width="150" style="display:block;max-width:150px;height:auto;border:0;" />
              <p style="margin:10px 0 0;font-size:12px;color:#5A657D;letter-spacing:0.4px;">${tagline}</p>
            </td>
          </tr>
          <tr>
            <td style="padding:32px 28px;">
              <h1 style="margin:0 0 16px;font-size:22px;line-height:1.4;color:#0B1B3B;">${heading}</h1>
              ${bodyHtml}
            </td>
          </tr>
          <tr>
            <td style="background:#0B1B3B;color:#FFFFFF;padding:22px 28px;text-align:center;font-size:12px;line-height:1.6;">
              <p style="margin:0 0 6px;color:#D4AF37;font-weight:600;">${brandName}</p>
              <p style="margin:0 0 6px;color:#D8E0F0;">${footerNote}</p>
              <p style="margin:0;color:#9FB0D1;">
                ${isTa ? 'தொடர்புக்கு:' : 'Support:'}
                <a href="mailto:hello.mindsettamil@gmail.com" style="color:#D4AF37;text-decoration:none;">hello.mindsettamil@gmail.com</a>
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function buildEmailTemplates(order, downloadUrl, baseUrl) {
  const isTa = order.language === 'ta';
  // Strictly use language-specific logo in email templates!
  const logoUrl = isTa
    ? `${baseUrl}/assets/images/logo-tamil.png`
    : `${baseUrl}/assets/images/logo-english.png`;

  const expiryMins = process.env.DOWNLOAD_LINK_EXPIRY_MINUTES || '60';
  const renewUrl = `${baseUrl}/download.html?order=${encodeURIComponent(order.orderNumber)}&lang=${order.language}`;

  // 1. Combined Order + Payment Confirmation + Ebook Delivery Email
  const subject = isTa
    ? `உங்கள் மின்புத்தகம் தயாராக உள்ளது! ஆர்டர் #${order.orderNumber} – மைண்ட்செட் தமிழ்`
    : `Your Ebook Is Ready! Order #${order.orderNumber} – Mindset Tamil`;

  const heading = isTa
    ? `நன்றி ${order.customerName}! உங்கள் ஆர்டர் & கட்டணம் உறுதி செய்யப்பட்டது.`
    : `Thank you, ${order.customerName}! Your Order & Payment Are Confirmed.`;

  const bodyHtml = isTa
    ? `<p style="font-size:15px;line-height:1.7;color:#263450;">மைண்ட்செட் தமிழ் தளத்தில் நீங்கள் வாங்கிய மின்புத்தகத்திற்கான கட்டணம் வெற்றிகரமாகப் பெறப்பட்டது. உங்கள் தமிழ் PDF மின்புத்தகத்தை கீழே உள்ள பொத்தானை அழுத்தி உடனடியாகப் பதிவிறக்கம் செய்துகொள்ளலாம்.</p>
       <table width="100%" cellspacing="0" cellpadding="10" style="background:#FFFDF7;border:1px solid #E6DEC8;border-radius:10px;margin:18px 0;font-size:14px;">
         <tr><td><strong>ஆர்டர் எண்:</strong></td><td>${order.orderNumber}</td></tr>
         <tr><td><strong>கட்டண ஐடி:</strong></td><td>${order.razorpayPaymentId || '-'}</td></tr>
         <tr><td><strong>மின்புத்தகம்:</strong></td><td>${order.ebookTitleSnapshot}</td></tr>
         <tr><td><strong>மொழி பதிப்பு:</strong></td><td>தமிழ் (Tamil PDF)</td></tr>
         <tr><td><strong>செலுத்திய தொகை:</strong></td><td>₹${order.amountInr}</td></tr>
       </table>
       <div style="text-align:center;margin:28px 0;">
         <a href="${downloadUrl}" style="display:inline-block;background:#006AFF;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:14px 28px;border-radius:10px;">தமிழ் மின்புத்தகத்தை பதிவிறக்கம் செய் (PDF)</a>
       </div>
       <p style="font-size:13px;line-height:1.6;color:#5A657D;background:#F4F7FC;padding:12px 14px;border-radius:8px;">
         <strong>முக்கிய குறிப்பு:</strong> பாதுகாப்பிற்காக இந்தப் பதிவிறக்க இணைப்பு <strong>${expiryMins} நிமிடங்கள்</strong> (அதிகபட்சம் ${order.maxDownloads} முறை) மட்டுமே செல்லுபடியாகும். இணைப்பு காலாவதியானால், <a href="${renewUrl}" style="color:#006AFF;">இங்கே கிளிக் செய்து</a> புதிய இணைப்பைப் பெறலாம்.
       </p>`
    : `<p style="font-size:15px;line-height:1.7;color:#263450;">Your payment has been securely verified. Your English PDF ebook is ready for immediate download using the button below.</p>
       <table width="100%" cellspacing="0" cellpadding="10" style="background:#FFFDF7;border:1px solid #E6DEC8;border-radius:10px;margin:18px 0;font-size:14px;">
         <tr><td><strong>Order Number:</strong></td><td>${order.orderNumber}</td></tr>
         <tr><td><strong>Payment ID:</strong></td><td>${order.razorpayPaymentId || '-'}</td></tr>
         <tr><td><strong>Ebook:</strong></td><td>${order.ebookTitleSnapshot}</td></tr>
         <tr><td><strong>Edition:</strong></td><td>English (PDF)</td></tr>
         <tr><td><strong>Amount Paid:</strong></td><td>₹${order.amountInr}</td></tr>
       </table>
       <div style="text-align:center;margin:28px 0;">
         <a href="${downloadUrl}" style="display:inline-block;background:#006AFF;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:14px 28px;border-radius:10px;">Download English Ebook (PDF)</a>
       </div>
       <p style="font-size:13px;line-height:1.6;color:#5A657D;background:#F4F7FC;padding:12px 14px;border-radius:8px;">
         <strong>Security Notice:</strong> For your protection, this link remains active for <strong>${expiryMins} minutes</strong> (up to ${order.maxDownloads} downloads). If the link expires, you can generate a fresh link anytime on our <a href="${renewUrl}" style="color:#006AFF;">Secure Ebook Delivery page</a>.
       </p>`;

  const html = wrapEmailLayout({
    lang: order.language,
    logoUrl,
    preheader: subject,
    heading,
    bodyHtml,
    footerNote: isTa
      ? 'இந்த மின்னஞ்சல் உங்கள் ஆர்டர் உறுதிப்படுத்தல் மற்றும் டிஜிட்டல் விநியோகத்திற்காக அனுப்பப்பட்டது.'
      : 'This email was sent to confirm your order and deliver your digital purchase.'
  });

  return { subject, html };
}

function buildExpiryRenewalEmail(order, newDownloadUrl, baseUrl) {
  const isTa = order.language === 'ta';
  const logoUrl = isTa
    ? `${baseUrl}/assets/images/logo-tamil.png`
    : `${baseUrl}/assets/images/logo-english.png`;
  const expiryMins = process.env.DOWNLOAD_LINK_EXPIRY_MINUTES || '60';

  const subject = isTa
    ? `புதிய பதிவிறக்க இணைப்பு – ஆர்டர் #${order.orderNumber} – மைண்ட்செட் தமிழ்`
    : `Your Fresh Download Link – Order #${order.orderNumber} – Mindset Tamil`;

  const heading = isTa
    ? 'உங்கள் புதிய பாதுகாப்பான பதிவிறக்க இணைப்பு தயார்'
    : 'Your New Secure Download Link Is Ready';

  const bodyHtml = isTa
    ? `<p style="font-size:15px;line-height:1.7;color:#263450;">வணக்கம் ${order.customerName}, உங்கள் கோரிக்கையின் பேரில் ஆர்டர் <strong>#${order.orderNumber}</strong> (${order.ebookTitleSnapshot}) க்கான புதிய பதிவிறக்க இணைப்பு உருவாக்கப்பட்டுள்ளது.</p>
       <div style="text-align:center;margin:26px 0;">
         <a href="${newDownloadUrl}" style="display:inline-block;background:#006AFF;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:14px 28px;border-radius:10px;">மின்புத்தகத்தை பதிவிறக்கம் செய் (PDF)</a>
       </div>
       <p style="font-size:13px;color:#5A657D;">இந்தப் புதிய இணைப்பு அடுத்த <strong>${expiryMins} நிமிடங்களுக்கு</strong> செல்லுபடியாகும்.</p>`
    : `<p style="font-size:15px;line-height:1.7;color:#263450;">Hello ${order.customerName}, as requested, we have generated a fresh secure download link for Order <strong>#${order.orderNumber}</strong> (${order.ebookTitleSnapshot}).</p>
       <div style="text-align:center;margin:26px 0;">
         <a href="${newDownloadUrl}" style="display:inline-block;background:#006AFF;color:#FFFFFF;text-decoration:none;font-weight:600;font-size:15px;padding:14px 28px;border-radius:10px;">Download Your Ebook (PDF)</a>
       </div>
       <p style="font-size:13px;color:#5A657D;">This refreshed link is valid for the next <strong>${expiryMins} minutes</strong>.</p>`;

  const html = wrapEmailLayout({
    lang: order.language,
    logoUrl,
    preheader: subject,
    heading,
    bodyHtml,
    footerNote: isTa ? 'மைண்ட்செட் தமிழ் வாடிக்கையாளர் சேவை' : 'Mindset Tamil Customer Delivery Service'
  });

  return { subject, html };
}

function buildSupportAutoReplyEmail(ticket, baseUrl) {
  const isTa = ticket.language === 'ta';
  const logoUrl = isTa
    ? `${baseUrl}/assets/images/logo-tamil.png`
    : `${baseUrl}/assets/images/logo-english.png`;

  const subject = isTa
    ? 'உங்கள் செய்தி கிடைத்தது – மைண்ட்செட் தமிழ் ஆதரவு'
    : 'We Received Your Message – Mindset Tamil Support';

  const heading = isTa
    ? `வணக்கம் ${ticket.name}, தொடர்பு கொண்டதற்கு நன்றி!`
    : `Hello ${ticket.name}, Thank You for Reaching Out!`;

  const bodyHtml = isTa
    ? `<p style="font-size:15px;line-height:1.7;color:#263450;">"<strong>${ticket.subject}</strong>" என்ற தலைப்பில் நீங்கள் அனுப்பிய செய்தி எங்களுக்குக் கிடைத்துள்ளது. எங்கள் குழு 24 மணி நேரத்திற்குள் உங்களுக்குப் பதிலளிக்கும்.</p>
       <blockquote style="background:#FFFDF7;border-left:4px solid #D4AF37;padding:12px 16px;margin:16px 0;color:#263450;font-size:14px;">${ticket.message}</blockquote>`
    : `<p style="font-size:15px;line-height:1.7;color:#263450;">We have received your inquiry regarding "<strong>${ticket.subject}</strong>". Our support team will reply to you within 24 hours.</p>
       <blockquote style="background:#FFFDF7;border-left:4px solid #D4AF37;padding:12px 16px;margin:16px 0;color:#263450;font-size:14px;">${ticket.message}</blockquote>`;

  const html = wrapEmailLayout({
    lang: ticket.language,
    logoUrl,
    preheader: subject,
    heading,
    bodyHtml,
    footerNote: isTa ? 'மைண்ட்செட் தமிழ் வாடிக்கையாளர் ஆதரவு மையம்' : 'Mindset Tamil Customer Support'
  });

  return { subject, html };
}

async function sendMailSafe({ to, subject, html, replyTo }) {
  const transporter = getTransporter();
  const fromName = process.env.EMAIL_FROM_NAME || 'Mindset Tamil';
  const fromAddr = process.env.EMAIL_FROM_ADDRESS || 'hello.mindsettamil@gmail.com';

  if (!transporter) {
    console.log(`[EMAIL-DEV-PREVIEW] SMTP not configured. Would send to=${to} | subject="${subject}"`);
    return { sent: false, previewMode: true };
  }

  try {
    const info = await transporter.sendMail({
      from: `"${fromName}" <${fromAddr}>`,
      to,
      replyTo: replyTo || fromAddr,
      subject,
      html
    });
    console.log(`[EMAIL] Sent to ${to} (${info.messageId})`);
    return { sent: true, messageId: info.messageId };
  } catch (err) {
    console.error(`[EMAIL] Failed to send to ${to}:`, err.message);
    return { sent: false, error: err.message };
  }
}

async function sendOrderDeliveryEmail(order, downloadUrl, baseUrl) {
  const { subject, html } = buildEmailTemplates(order, downloadUrl, baseUrl);
  return sendMailSafe({ to: order.customerEmail, subject, html });
}

async function sendRenewedLinkEmail(order, newDownloadUrl, baseUrl) {
  const { subject, html } = buildExpiryRenewalEmail(order, newDownloadUrl, baseUrl);
  return sendMailSafe({ to: order.customerEmail, subject, html });
}

async function sendSupportEmails(ticket, baseUrl) {
  const { subject, html } = buildSupportAutoReplyEmail(ticket, baseUrl);
  await sendMailSafe({ to: ticket.email, subject, html });
  // Forward notification to hello.mindsettamil@gmail.com
  const adminAddr = process.env.EMAIL_FROM_ADDRESS || 'hello.mindsettamil@gmail.com';
  await sendMailSafe({
    to: adminAddr,
    replyTo: ticket.email,
    subject: `[Customer Support - ${ticket.language.toUpperCase()}] ${ticket.subject}`,
    html: `<p><strong>From:</strong> ${ticket.name} (${ticket.email})</p><p><strong>Language:</strong> ${ticket.language}</p><p><strong>Message:</strong></p><p>${ticket.message}</p>`
  });
}

module.exports = {
  sendOrderDeliveryEmail,
  sendRenewedLinkEmail,
  sendSupportEmails,
  buildEmailTemplates,
  buildExpiryRenewalEmail,
  buildSupportAutoReplyEmail
};
