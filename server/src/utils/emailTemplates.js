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
    return `₹${num.toLocaleString('en-IN')}`;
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
            <strong>Security Notice:</strong> Do not share this code with anyone. If you did not request a password reset, please ignore this email—your account remains secure.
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

// 3. Booking Request Received – Customer
export const bookingRequestCustomerTemplate = (booking) => {
    const estimatedFare = formatCurrency(booking.totalPrice);
    const driverCharge = booking.driverCharge > 0 ? formatCurrency(booking.driverCharge) : null;
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Booking Request Received',
        title: 'We Have Received Your Request',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hello ${escapeHtml(booking.customerName || 'Valued Customer')},
          </p>
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Thank you for choosing ${BRAND_NAME}! Your booking request has been received successfully. Our team will contact you shortly to discuss the final fare and confirm your journey.
          </p>
          ${renderSectionCard('Booking Summary', [
              { label: 'Booking ID', value: booking.bookingId },
              { label: 'Car', value: booking.carName },
              { label: 'Trip Type', value: formatTripType(booking.tripType) },
          ])}
          ${renderSectionCard('Journey Details', [
              { label: 'Pickup Location', value: booking.pickupLocation },
              { label: 'Drop Location', value: booking.dropLocation },
              { label: 'Journey Date', value: journeyDate },
          ])}
          ${renderSectionCard('Estimated Charges', [
              { label: 'Estimated Fare', value: estimatedFare },
              { label: 'Applicable Driver Charge', value: driverCharge },
              { label: 'Toll Tax & Parking', value: 'Payable at actual cost' },
          ])}
        `,
    });

    const text = `Booking Request Received - ${BRAND_NAME}

Hello ${booking.customerName || 'Valued Customer'},

Thank you for choosing ${BRAND_NAME}! Your booking request has been received successfully. Our team will contact you shortly to discuss the final fare and confirm your journey.

Booking ID: ${booking.bookingId}
Car: ${booking.carName}
Trip Type: ${formatTripType(booking.tripType)}
Pickup: ${booking.pickupLocation}
Drop: ${booking.dropLocation}
Journey Date: ${journeyDate}
${estimatedFare ? `Estimated Fare: ${estimatedFare}\n` : ''}${driverCharge ? `Applicable Driver Charge: ${driverCharge}\n` : ''}Toll Tax & Parking: Payable at actual cost${formatSupportText(booking)}

${BRAND_NAME} Team`;

    return { html, text };
};

// 4. New Booking Notification – Admin/Owner
export const bookingRequestAdminTemplate = (booking) => {
    const estimatedFare = formatCurrency(booking.totalPrice);
    const driverCharge = booking.driverCharge > 0 ? formatCurrency(booking.driverCharge) : null;
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Admin Alert',
        title: 'New Booking Request',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            A new chauffeur-driven booking request has been submitted and requires review.
          </p>
          ${renderSectionCard('Customer Details', [
              { label: 'Customer Name', value: booking.customerName },
              { label: 'Customer Phone', value: booking.customerPhone },
              { label: 'Customer Email', value: booking.customerEmail },
          ])}
          ${renderSectionCard('Booking & Journey Details', [
              { label: 'Booking ID', value: booking.bookingId },
              { label: 'Selected Car', value: booking.carName },
              { label: 'Trip Type', value: formatTripType(booking.tripType) },
              { label: 'Pickup Location', value: booking.pickupLocation },
              { label: 'Drop Location', value: booking.dropLocation },
              { label: 'Journey Date', value: journeyDate },
          ])}
          ${renderSectionCard('Fare Snapshot', [
              { label: 'Estimated Fare', value: estimatedFare },
              { label: 'Driver Charge Snapshot', value: driverCharge },
          ])}
          ${renderCtaButton('Review Booking in Admin Panel', booking.adminBookingUrl)}
        `,
    });

    const text = `New Booking Request - ${BRAND_NAME}

Booking ID: ${booking.bookingId}
Customer Name: ${booking.customerName}
Customer Phone: ${booking.customerPhone}
Customer Email: ${booking.customerEmail}
Selected Car: ${booking.carName}
Trip Type: ${formatTripType(booking.tripType)}
Pickup: ${booking.pickupLocation}
Drop: ${booking.dropLocation}
Journey Date: ${journeyDate}
${estimatedFare ? `Estimated Fare: ${estimatedFare}\n` : ''}${driverCharge ? `Driver Charge Snapshot: ${driverCharge}\n` : ''}${booking.adminBookingUrl ? `Review Booking: ${booking.adminBookingUrl}\n` : ''}`;

    return { html, text };
};

// 5. Booking Confirmed – Customer
export const bookingConfirmedTemplate = (booking) => {
    const finalFare = formatCurrency(booking.finalAgreedFare);
    const driverCharge = booking.driverCharge > 0 ? formatCurrency(booking.driverCharge) : null;
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Journey Confirmed',
        title: 'Your Booking is Confirmed',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hello ${escapeHtml(booking.customerName || 'Valued Customer')},
          </p>
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Great news! Your ${BRAND_NAME} booking has been confirmed. Here are your confirmed journey details:
          </p>
          ${renderSectionCard('Booking Summary', [
              { label: 'Booking ID', value: booking.bookingId },
              { label: 'Car', value: booking.carName },
              { label: 'Trip Type', value: formatTripType(booking.tripType) },
          ])}
          ${renderSectionCard('Journey Details', [
              { label: 'Pickup Location', value: booking.pickupLocation },
              { label: 'Drop Location', value: booking.dropLocation },
              { label: 'Journey Date', value: journeyDate },
              { label: 'Pickup Time', value: booking.pickupTime || 'As scheduled' },
          ])}
          ${renderSectionCard('Agreed Fare & Charges', [
              { label: 'Final Agreed Fare', value: finalFare || 'Confirmed with team' },
              { label: 'Driver Charge', value: driverCharge },
              { label: 'Additional Charges', value: 'Toll tax & parking payable at actual cost' },
          ])}
        `,
    });

    const text = `Booking Confirmed - ${BRAND_NAME}

Hello ${booking.customerName || 'Valued Customer'},

Your ${BRAND_NAME} booking has been confirmed!

Booking ID: ${booking.bookingId}
Car: ${booking.carName}
Trip Type: ${formatTripType(booking.tripType)}
Pickup: ${booking.pickupLocation}
Drop: ${booking.dropLocation}
Journey Date: ${journeyDate}
Pickup Time: ${booking.pickupTime || 'As scheduled'}
Final Agreed Fare: ${finalFare || 'Confirmed with team'}
${driverCharge ? `Driver Charge: ${driverCharge}\n` : ''}Additional Charges: Toll tax & parking payable at actual cost${formatSupportText(booking)}

${BRAND_NAME} Team`;

    return { html, text };
};

// 6. Booking Rejected – Customer
export const bookingRejectedTemplate = (booking) => {
    const journeyDate = formatDate(booking.startDate);

    const html = emailLayout({
        subtitle: 'Booking Update',
        title: 'Booking Request Update',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hello ${escapeHtml(booking.customerName || 'Valued Customer')},
          </p>
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            We sincerely apologize, but we are unable to accommodate your booking request at this time. Your booking request has been marked as <strong>rejected</strong>.
          </p>
          ${renderSectionCard('Booking & Journey Details', [
              { label: 'Booking ID', value: booking.bookingId },
              { label: 'Car', value: booking.carName },
              { label: 'Pickup Location', value: booking.pickupLocation },
              { label: 'Drop Location', value: booking.dropLocation },
              { label: 'Journey Date', value: journeyDate },
          ])}
          <p style="margin: 0; font-size: 14px; line-height: 20px; color: ${COLORS.muted};">
            Please feel free to submit a new request for another vehicle or date, or reach out to our team for assistance.
          </p>
        `,
    });

    const text = `Booking Request Update - ${BRAND_NAME}

Hello ${booking.customerName || 'Valued Customer'},

We sincerely apologize, but we are unable to accommodate your booking request at this time. Your booking request has been marked as rejected.

Booking ID: ${booking.bookingId}
Car: ${booking.carName}
Pickup: ${booking.pickupLocation}
Drop: ${booking.dropLocation}
Journey Date: ${journeyDate}${formatSupportText(booking)}

${BRAND_NAME} Team`;

    return { html, text };
};

// 7. Booking Cancelled – Customer
export const bookingCancelledTemplate = (booking) => {
    const journeyDate = formatDate(booking.startDate);
    const cancellationDate = formatDate(booking.cancellationDate || new Date());

    const html = emailLayout({
        subtitle: 'Cancellation Notice',
        title: 'Booking Cancelled',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hello ${escapeHtml(booking.customerName || 'Valued Customer')},
          </p>
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            This is to confirm that your ${BRAND_NAME} booking has been <strong>cancelled</strong>.
          </p>
          ${renderSectionCard('Cancellation Summary', [
              { label: 'Booking ID', value: booking.bookingId },
              { label: 'Status', value: 'Cancelled' },
              { label: 'Cancellation Date', value: cancellationDate },
              { label: 'Car', value: booking.carName },
              { label: 'Pickup Location', value: booking.pickupLocation },
              { label: 'Drop Location', value: booking.dropLocation },
              { label: 'Journey Date', value: journeyDate },
          ])}
        `,
    });

    const text = `Booking Cancelled - ${BRAND_NAME}

Hello ${booking.customerName || 'Valued Customer'},

This is to confirm that your ${BRAND_NAME} booking has been cancelled.

Booking ID: ${booking.bookingId}
Status: Cancelled
Cancellation Date: ${cancellationDate}
Car: ${booking.carName}
Pickup: ${booking.pickupLocation}
Drop: ${booking.dropLocation}
Journey Date: ${journeyDate}${formatSupportText(booking)}

${BRAND_NAME} Team`;

    return { html, text };
};

// 8. Booking Completed – Customer
export const bookingCompletedTemplate = (booking) => {
    const html = emailLayout({
        subtitle: 'Trip Completed',
        title: 'Thank You for Travelling with Us',
        supportEmail: booking.supportEmail,
        supportPhone: booking.supportPhone,
        bodyHtml: `
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Hello ${escapeHtml(booking.customerName || 'Valued Customer')},
          </p>
          <p style="margin: 0 0 14px 0; font-size: 15px; line-height: 22px; color: ${COLORS.text};">
            Your ${BRAND_NAME} trip has been marked as completed. We hope you had a comfortable and seamless journey.
          </p>
          ${renderSectionCard('Trip Summary', [
              { label: 'Booking ID', value: booking.bookingId },
              { label: 'Car', value: booking.carName },
              { label: 'Pickup Location', value: booking.pickupLocation },
              { label: 'Drop Location', value: booking.dropLocation },
          ])}
        `,
    });

    const text = `Trip Completed - ${BRAND_NAME}

Hello ${booking.customerName || 'Valued Customer'},

Your ${BRAND_NAME} trip has been marked as completed. Thank you for travelling with us!

Booking ID: ${booking.bookingId}
Car: ${booking.carName}
Pickup: ${booking.pickupLocation}
Drop: ${booking.dropLocation}${formatSupportText(booking)}

${BRAND_NAME} Team`;

    return { html, text };
};
