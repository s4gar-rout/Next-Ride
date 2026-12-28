import ConfirmModal from "../../../components/ConfirmModal";

export default function CancelBookingModal({
  isOpen,
  bookingId,
  cancelling = false,
  error = "",
  onClose,
  onConfirm,
}) {
  return (
    <ConfirmModal
      isOpen={isOpen}
      title="Cancel booking?"
      subtitle={bookingId ? `#${bookingId}` : ""}
      description="Are you sure you want to cancel this booking? This action cannot be undone."
      cancelLabel="KEEP BOOKING"
      confirmLabel="YES, CANCEL BOOKING"
      loadingLabel="CANCELLING..."
      variant="danger"
      loading={cancelling}
      error={error}
      onClose={onClose}
      onConfirm={onConfirm}
    />
  );
}
