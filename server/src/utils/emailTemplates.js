
const emailLayout = (title, content) => `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 24px; color: #333;">
    <h2 style="color: #2563eb;">NEXTRIDE</h2>
    <h3>${title}</h3>
    ${content}
    <hr style="margin-top: 30px; border: 0; border-top: 1px solid #ddd;" />
    <p style="font-size: 12px; color: #777;">
      Thank you for choosing NEXTRIDE.
    </p>
  </div>
`;

export const bookingRequestTemplate = (booking) =>
    emailLayout(
        'New Booking Request',
        `
      <p>A new booking request has been received.</p>
      <p><strong>Customer:</strong> ${booking.customerName}</p>
      <p><strong>Car:</strong> ${booking.carName}</p>
      <p><strong>Pickup:</strong> ${booking.pickupLocation}</p>
      <p><strong>Drop:</strong> ${booking.dropLocation}</p>
      <p><strong>Total Price:</strong> ₹${booking.totalPrice}</p>
    `
    );

export const bookingConfirmedTemplate = (booking) =>
    emailLayout(
        'Booking Confirmed',
        `
      <p>Hello ${booking.customerName},</p>
      <p>Your booking has been confirmed successfully!</p>
      <p><strong>Car:</strong> ${booking.carName}</p>
      <p><strong>Pickup:</strong> ${booking.pickupLocation}</p>
      <p><strong>Drop:</strong> ${booking.dropLocation}</p>
      <p><strong>Total Price:</strong> ₹${booking.totalPrice}</p>
      <p><strong>Contact:</strong> ${booking.ownerPhone}</p>
    `
    );

export const bookingRejectedTemplate = (booking) =>
    emailLayout(
        'Booking Rejected',
        `
      <p>Hello ${booking.customerName},</p>
      <p>Unfortunately, your booking request has been rejected.</p>
      <p>Please contact NEXTRIDE for more information.</p>
    `
    );

export const bookingCancelledTemplate = (booking) =>
    emailLayout(
        'Booking Cancelled',
        `
      <p>A booking has been cancelled.</p>
      <p><strong>Customer:</strong> ${booking.customerName}</p>
      <p><strong>Car:</strong> ${booking.carName}</p>
      <p><strong>Booking ID:</strong> ${booking.bookingId}</p>
    `
    );

export const bookingCompletedTemplate = (booking) =>
    emailLayout(
        'Trip Completed',
        `
      <p>Hello ${booking.customerName},</p>
      <p>Your NEXTRIDE trip has been marked as completed.</p>
      <p>Thank you for travelling with us!</p>
    `
    );
