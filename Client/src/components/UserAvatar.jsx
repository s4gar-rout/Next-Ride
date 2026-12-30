import { useState } from "react";

function getUserInitial(user) {
  const source = (user?.name || user?.email || "U").trim();
  return source.charAt(0).toUpperCase();
}

export default function UserAvatar({
  user,
  previewUrl = "",
  className = "h-8 w-8 text-xs",
  fallbackClassName = "bg-[var(--nex-btn-bg)] text-[var(--nex-btn-text)]",
}) {
  const imageSrc = previewUrl || user?.profileImage?.url || "";
  const [failedSrc, setFailedSrc] = useState("");
  const showImage = Boolean(imageSrc) && failedSrc !== imageSrc;

  if (showImage) {
    return (
      <img
        src={imageSrc}
        alt={user?.name ? `${user.name} profile` : "Profile"}
        onError={() => setFailedSrc(imageSrc)}
        className={`shrink-0 rounded-full object-cover object-center ${className}`}
      />
    );
  }

  return (
    <span
      aria-hidden="true"
      className={`flex shrink-0 items-center justify-center rounded-full font-bold ${className} ${fallbackClassName}`}
    >
      {getUserInitial(user)}
    </span>
  );
}
