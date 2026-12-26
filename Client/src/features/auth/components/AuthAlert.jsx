import { FiAlertCircle, FiCheckCircle, FiInfo } from "react-icons/fi";

const VARIANT_CONFIG = {
  error: {
    container: "border-red-400/35 bg-red-500/10 text-red-200",
    Icon: FiAlertCircle,
    iconClass: "text-red-300",
    role: "alert",
  },
  success: {
    container: "border-emerald-400/35 bg-emerald-500/10 text-emerald-100",
    Icon: FiCheckCircle,
    iconClass: "text-emerald-300",
    role: "status",
  },
  info: {
    container: "border-[#80AFFF]/30 bg-[#06132F] text-[#F8F0E5]/90",
    Icon: FiInfo,
    iconClass: "text-[#80AFFF]",
    role: "status",
  },
};

export default function AuthAlert({ variant = "info", message = "" }) {
  if (!message) return null;

  const { container, Icon, iconClass, role } =
    VARIANT_CONFIG[variant] || VARIANT_CONFIG.info;

  return (
    <div
      role={role}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-2.5 text-xs font-medium leading-5 ${container}`}
    >
      <Icon size={15} className={`mt-0.5 shrink-0 ${iconClass}`} />
      <span>{message}</span>
    </div>
  );
}
