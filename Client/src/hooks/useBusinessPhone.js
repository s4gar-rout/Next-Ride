import { useEffect, useState } from "react";
import { getBusinessContact } from "../services/settings.service";

export default function useBusinessPhone() {
  const [bookingPhone, setBookingPhone] = useState("");

  useEffect(() => {
    let active = true;
    getBusinessContact()
      .then((phone) => {
        if (active && typeof phone === "string") {
          setBookingPhone(phone.trim());
        }
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const normalized = bookingPhone.replace(/[^\d+]/g, "");
  const telHref = normalized.length >= 8 ? `tel:${normalized}` : "";

  return { bookingPhone, telHref };
}
