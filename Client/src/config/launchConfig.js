// Launch mode toggle: set VITE_LAUNCH_MODE="false" in .env or flip default to false after launch.
const envLaunchMode = import.meta.env.VITE_LAUNCH_MODE;

export const IS_LAUNCH_MODE =
  envLaunchMode !== undefined ? envLaunchMode !== "false" : true;

// Target launch: 01 January 2027, 12:00 PM IST (UTC+05:30)
export const LAUNCH_TARGET_ISO = "2027-01-01T12:00:00+05:30";
export const LAUNCH_TARGET_TIMESTAMP = Date.parse(LAUNCH_TARGET_ISO);
