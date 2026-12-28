const BRAND_NAME = 'NEXTRIDES';
const COLORS = {
    navy: '#082052',
    navyDark: '#051537',
    beige: '#F8F0E5',
    white: '#FFFFFF',
    text: '#1E293B',
    muted: '#64748B',
    border: '#E2E8F0',
    accentBg: '#F8FAFC',
    successBg: '#ECFDF5',
    successText: '#065F46',
    warningBg: '#FEF3C7',
    warningText: '#92400E',
    dangerBg: '#FEF2F2',
    dangerText: '#991B1B',
};

const FONT_FAMILY =
    "'Satoshi', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif";

export const escapeHtml = (value) => {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
};

const formatCurrency = (amount) => {
    const num = Number(amount);
    if (!Number.isFinite(num)) return null;
    return `\u20B9${num.toLocaleString('en-IN')}`;
};

const formatDate = (value) => {
    if (!value) return 'Not specified';
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) return String(value);
    return date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
    });
};

const formatTripType = (tripType) => {
    if (tripType === 'round-trip') return 'Round Trip';
    if (tripType === 'one-way') return 'One Way';
    return tripType ? String(tripType) : 'Not specified';
};

const renderBrandWordmark = () => `
  <span style="font-family: ${FONT_FAMILY}; font-size: 22px; font-weight: 800; letter-spacing: 3px; color: ${COLORS.white}; text-transform: uppercase;">
    ${BRAND_NAME}
  </span>
`;

const renderHeader = (subtitle) => `
  <tr>
    <td align="center" style="background-color: ${COLORS.navy}; padding: 28px 24px; border-radius: 12px 12px 0 0;">
      ${renderBrandWordmark()}
      ${
          subtitle
              ? `<p style="margin: 8px 0 0 0; font-family: ${FONT_FAMILY}; font-size: 13px; letter-spacing: 0.6px; color: ${COLORS.beige}; text-transform: uppercase;">${escapeHtml(subtitle)}</p>`
              : ''
      }
    </td>
  </tr>
`;

const renderFooter = ({ supportEmail, supportPhone } = {}) => {
    const contactLines = [];
    if (supportEmail) {
        contactLines.push(
            `Email: <a href="mailto:${escapeHtml(supportEmail)}" style="color: ${COLORS.navy}; text-decoration: none;">${escapeHtml(supportEmail)}</a>`
        );
    }
    if (supportPhone) {
        contactLines.push(`Phone: ${escapeHtml(supportPhone)}`);
    }

    return `
      <tr>
        <td style="background-color: ${COLORS.beige}; padding: 20px 24px; border-top: 1px solid ${COLORS.border}; border-radius: 0 0 12px 12px;">
          ${
              contactLines.length > 0
                  ? `<p style="margin: 0 0 10px 0; font-family: ${FONT_FAMILY}; font-size: 12px; line-height: 18px; color: ${COLORS.text}; text-align: center;">
                      <strong>Need assistance?</strong> ${contactLines.join(' &nbsp;|&nbsp; ')}
                    </p>`
                  : ''
          }
          <p style="margin: 0; font-family: ${FONT_FAMILY}; font-size: 12px; line-height: 18px; color: ${COLORS.muted}; text-align: center;">
            &copy; ${new Date().getFullYear()} ${BRAND_NAME}. Premium Chauffeur-Driven Car Rentals.<br />
            This is an automated transactional email. Please do not reply directly to this message.
          </p>
        </td>
      </tr>
    `;
};

const renderSectionCard = (title, rows) => {
    const validRows = rows.filter((row) => row && row.value !== null && row.value !== undefined && row.value !== '');
    if (validRows.length === 0) return '';

    const rowsHtml = validRows
        .map(
            (row, idx) => `
        <tr>
          <td style="padding: 10px 0; font-family: ${FONT_FAMILY}; font-size: 13px; color: ${COLORS.muted}; width: 42%; vertical-align: top; ${idx < validRows.length - 1 ? `border-bottom: 1px solid ${COLORS.border};` : ''}">
            ${escapeHtml(row.label)}
          </td>
          <td style="padding: 10px 0; font-family: ${FONT_FAMILY}; font-size: 13px; font-weight: 600; color: ${COLORS.text}; text-align: right; vertical-align: top; ${idx < validRows.length - 1 ? `border-bottom: 1px solid ${COLORS.border};` : ''}">
            ${escapeHtml(row.value)}
          </td>
        </tr>
      `
        )
        .join('');

    return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: ${COLORS.accentBg}; border: 1px solid ${COLORS.border}; border-radius: 8px; margin: 16px 0;">
        <tr>
          <td style="padding: 16px 18px;">
            <p style="margin: 0 0 10px 0; font-family: ${FONT_FAMILY}; font-size: 12px; font-weight: 700; letter-spacing: 0.8px; text-transform: uppercase; color: ${COLORS.navy};">
              ${escapeHtml(title)}
            </p>
            <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
              ${rowsHtml}
            </table>
          </td>
        </tr>
      </table>
    `;
};

const renderCtaButton = (label, url) => {
    if (!url) return '';
    return `
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 22px 0 8px 0;">
        <tr>
          <td align="center">
            <a href="${escapeHtml(url)}" target="_blank" rel="noopener noreferrer"
               style="display: inline-block; background-color: ${COLORS.navy}; color: ${COLORS.white}; font-family: ${FONT_FAMILY}; font-size: 14px; font-weight: 600; text-decoration: none; padding: 12px 26px; border-radius: 8px;">
              ${escapeHtml(label)}
            </a>
          </td>
        </tr>
      </table>
    `;
};

const emailLayout = ({ subtitle, title, bodyHtml, supportEmail, supportPhone }) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)} - ${BRAND_NAME}</title>
</head>
<body style="margin: 0; padding: 0; background-color: ${COLORS.beige}; font-family: ${FONT_FAMILY}; color: ${COLORS.text};">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background-color: ${COLORS.beige}; padding: 28px 12px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; background-color: ${COLORS.white}; border-radius: 12px; border: 1px solid ${COLORS.border};">
          ${renderHeader(subtitle)}
          <tr>
            <td style="padding: 28px 24px;">
              <h1 style="margin: 0 0 14px 0; font-family: ${FONT_FAMILY}; font-size: 22px; font-weight: 700; color: ${COLORS.navy};">
                ${escapeHtml(title)}
              </h1>
              ${bodyHtml}
            </td>
          </tr>
          ${renderFooter({ supportEmail, supportPhone })}
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

const formatSupportText = ({ supportEmail, supportPhone } = {}) => {
    const parts = [];
    if (supportEmail) parts.push(`Email: ${supportEmail}`);
    if (supportPhone) parts.push(`Phone: ${supportPhone}`);
    return parts.length > 0 ? `\nSupport: ${parts.join(' | ')}` : '';
};

// 1. Registration OTP
export const registrationOtpTemplate = ({ otp, expiryMinutes = 5, supportEmail, supportPhone }) => {
    const html = emailLayout({
        subtitle: 'Account Verification',
        title: 'Verify Your Email Address',
        supportEmail,
        supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Welcome to <strong>${BRAND_NAME}</strong>. Use the one-time password (OTP) below to complete your registration:
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 20px 0;">
            <tr>
              <td align="center" style="background-color: ${COLORS.beige}; border: 1px dashed ${COLORS.navy}; border-radius: 10px; padding: 18px;">
                <span style="font-family: ${FONT_FAMILY}; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: ${COLORS.navy};">
                  ${escapeHtml(otp)}
                </span>
              </td>
            </tr>
          </table>
          <p style="margin: 0 0 10px 0; font-size: 14px; line-height: 20px; color: ${COLORS.text};">
            This OTP is valid for <strong>${escapeHtml(expiryMinutes)} minutes</strong>.
          </p>
          <p style="margin: 0; font-size: 13px; line-height: 20px; color: ${COLORS.muted};">
            <strong>Security Notice:</strong> Never share this OTP with anyone. ${BRAND_NAME} representatives will never ask for your verification code. If you did not request this, you can safely ignore this email.
          </p>
        `,
    });

    const text = `Welcome to ${BRAND_NAME}!

Verify Your Email Address

Your registration OTP is: ${otp}
This OTP is valid for ${expiryMinutes} minutes.

Security Notice: Never share this OTP with anyone. ${BRAND_NAME} representatives will never ask for your verification code.
If you did not request this verification, please ignore this email.${formatSupportText({ supportEmail, supportPhone })}

${BRAND_NAME} Team`;

    return { html, text };
};

// 2. Password Reset OTP
export const passwordResetOtpTemplate = ({ otp, expiryMinutes = 5, supportEmail, supportPhone }) => {
    const html = emailLayout({
        subtitle: 'Security & Account Recovery',
        title: 'Reset Your Password',
        supportEmail,
        supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            We received a request to reset your <strong>${BRAND_NAME}</strong> account password. Enter the OTP below to proceed:
          </p>
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin: 20px 0;">
            <tr>
              <td align="center" style="background-color: ${COLORS.beige}; border: 1px dashed ${COLORS.navy}; border-radius: 10px; padding: 18px;">
                <span style="font-family: ${FONT_FAMILY}; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: ${COLORS.navy};">
                  ${escapeHtml(otp)}
                </span>
              </td>
            </tr>
          </table>
          <p style="margin: 0 0 10px 0; font-size: 14px; line-height: 20px; color: ${COLORS.text};">
            This OTP is valid for <strong>${escapeHtml(expiryMinutes)} minutes</strong>.
          </p>
          <p style="margin: 0; font-size: 13px; line-height: 20px; color: ${COLORS.muted};">
            <strong>Security Notice:</strong> Do not share this code with anyone. If you did not request a password reset, please ignore this email; your account remains secure.
          </p>
        `,
    });

    const text = `Password Reset Request - ${BRAND_NAME}

We received a request to reset your ${BRAND_NAME} account password.
Your password reset OTP is: ${otp}
This OTP is valid for ${expiryMinutes} minutes.

Security Notice: Do not share this code with anyone.
If you did not request a password reset, please ignore this email.${formatSupportText({ supportEmail, supportPhone })}

${BRAND_NAME} Team`;

    return { html, text };
};

// 3. Booking Request Received â€“ Customer
export const bookingRequestCustomerTemplate = (booking) => {
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Booking Request',
        title: 'Request Received',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hi ${escapeHtml(booking.customerName || 'Guest')}, we have received your booking request and will update you shortly.
          </p>
          ${renderSectionCard('Booking Summary', [
              { label: 'Booking Reference', value: booking.bookingId },
              { label: 'Vehicle', value: booking.carName },
              { label: 'Journey Date', value: journeyDate },
              { label: 'Status', value: 'Pending' },
          ])}
        `,
    });

    const text = `Request Received - ${BRAND_NAME}

Hi ${booking.customerName || 'Guest'}, we have received your booking request.

Booking Reference: ${booking.bookingId}
Vehicle: ${booking.carName}
Journey Date: ${journeyDate}
Status: Pending`;

    return { html, text };
};

// 4. New Booking Request â€“ Admin / Owner
export const bookingRequestAdminTemplate = (booking) => {
    const estimatedFare = formatCurrency(booking.totalPrice);
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Admin Alert',
        title: 'New Booking Request',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            A new booking request requires your review.
          </p>
          ${renderSectionCard('Request Details', [
              { label: 'Booking Reference', value: booking.bookingId },
              { label: 'Customer', value: booking.customerName },
              { label: 'Phone', value: booking.customerPhone },
              { label: 'Email', value: booking.customerEmail },
              { label: 'Vehicle', value: booking.carName },
              { label: 'Trip Type', value: formatTripType(booking.tripType) },
              { label: 'Pickup', value: booking.pickupLocation },
              { label: 'Drop', value: booking.dropLocation },
              { label: 'Journey Date', value: journeyDate },
              { label: 'Estimated Fare', value: estimatedFare },
              { label: 'Status', value: 'Pending' },
          ])}
          ${renderCtaButton('Review Booking', booking.adminBookingUrl)}
        `,
    });

    const text = `New Booking Request - ${BRAND_NAME}

Booking Reference: ${booking.bookingId}
Customer: ${booking.customerName}
Phone: ${booking.customerPhone}
Email: ${booking.customerEmail}
Vehicle: ${booking.carName}
Trip Type: ${formatTripType(booking.tripType)}
Pickup: ${booking.pickupLocation}
Drop: ${booking.dropLocation}
Journey Date: ${journeyDate}
${estimatedFare ? `Estimated Fare: ${estimatedFare}\n` : ''}Status: Pending
${booking.adminBookingUrl ? `Review Booking: ${booking.adminBookingUrl}\n` : ''}`;

    return { html, text };
};

// 5. Booking Confirmed â€“ Customer
export const bookingConfirmedTemplate = (booking) => {
    const finalFare = formatCurrency(booking.finalAgreedFare);
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Booking Confirmed',
        title: 'Your Ride Is Confirmed',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hi ${escapeHtml(booking.customerName || 'Guest')}, your booking has been confirmed.
          </p>
          ${renderSectionCard('Booking Summary', [
              { label: 'Booking Reference', value: booking.bookingId },
              { label: 'Vehicle', value: booking.carName },
              { label: 'Journey Date', value: journeyDate },
              { label: 'Pickup', value: booking.pickupLocation },
              { label: 'Drop', value: booking.dropLocation },
              { label: 'Final Agreed Fare', value: finalFare },
              { label: 'Status', value: 'Confirmed' },
          ])}
        `,
    });

    const text = `Your Ride Is Confirmed - ${BRAND_NAME}

Hi ${booking.customerName || 'Guest'}, your booking has been confirmed.

Booking Reference: ${booking.bookingId}
Vehicle: ${booking.carName}
Journey Date: ${journeyDate}
Pickup: ${booking.pickupLocation}
Drop: ${booking.dropLocation}
${finalFare ? `Final Agreed Fare: ${finalFare}\n` : ''}Status: Confirmed`;

    return { html, text };
};

// 6. Booking Rejected â€“ Customer
export const bookingRejectedTemplate = (booking) => {
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Booking Update',
        title: 'Booking Request Unavailable',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hi ${escapeHtml(booking.customerName || 'Guest')}, we are unable to confirm your booking request at this time.
          </p>
          ${renderSectionCard('Booking Summary', [
              { label: 'Booking Reference', value: booking.bookingId },
              { label: 'Vehicle', value: booking.carName },
              { label: 'Journey Date', value: journeyDate },
              { label: 'Status', value: 'Rejected' },
          ])}
        `,
    });

    const text = `Booking Request Unavailable - ${BRAND_NAME}

Hi ${booking.customerName || 'Guest'}, we are unable to confirm your booking request at this time.

Booking Reference: ${booking.bookingId}
Vehicle: ${booking.carName}
Journey Date: ${journeyDate}
Status: Rejected`;

    return { html, text };
};

// 7. Booking Cancelled â€“ Customer
export const bookingCancelledTemplate = (booking) => {
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Booking Update',
        title: 'Booking Cancelled',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hi ${escapeHtml(booking.customerName || 'Guest')}, your booking has been cancelled.
          </p>
          ${renderSectionCard('Booking Summary', [
              { label: 'Booking Reference', value: booking.bookingId },
              { label: 'Vehicle', value: booking.carName },
              { label: 'Journey Date', value: journeyDate },
              { label: 'Status', value: 'Cancelled' },
          ])}
        `,
    });

    const text = `Booking Cancelled - ${BRAND_NAME}

Hi ${booking.customerName || 'Guest'}, your booking has been cancelled.

Booking Reference: ${booking.bookingId}
Vehicle: ${booking.carName}
Journey Date: ${journeyDate}
Status: Cancelled`;

    return { html, text };
};

// 8. Booking Completed â€“ Customer
export const bookingCompletedTemplate = (booking) => {
    const finalFare = formatCurrency(booking.finalAgreedFare);
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Trip Completed',
        title: 'Thank You for Riding with Us',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 16px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hi ${escapeHtml(booking.customerName || 'Guest')}, thank you for travelling with ${BRAND_NAME}.
          </p>
          ${renderSectionCard('Trip Summary', [
              { label: 'Booking Reference', value: booking.bookingId },
              { label: 'Vehicle', value: booking.carName },
              { label: 'Journey Date', value: journeyDate },
              { label: 'Final Fare', value: finalFare },
              { label: 'Status', value: 'Completed' },
          ])}
        `,
    });

    const text = `Thank You for Riding with Us - ${BRAND_NAME}

Hi ${booking.customerName || 'Guest'}, thank you for travelling with ${BRAND_NAME}.

Booking Reference: ${booking.bookingId}
Vehicle: ${booking.carName}
Journey Date: ${journeyDate}
${finalFare ? `Final Fare: ${finalFare}\n` : ''}Status: Completed`;

    return { html, text };
};
