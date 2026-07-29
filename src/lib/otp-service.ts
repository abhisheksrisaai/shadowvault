import { doc, setDoc, getDoc, deleteDoc, Timestamp } from "firebase/firestore";
import { db } from "./firebase";

const OTP_COLLECTION = "otp_codes";
const OTP_EXPIRY_MINUTES = 5;
const OTP_LENGTH = 6;

function generateOtp(): string {
  return Array.from({ length: OTP_LENGTH }, () =>
    Math.floor(Math.random() * 10),
  ).join("");
}

export async function createOtp(userId: string): Promise<string> {
  const code = generateOtp();
  const expiresAt = Timestamp.fromDate(
    new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000),
  );
  await setDoc(doc(db, OTP_COLLECTION, userId), {
    code,
    userId,
    expiresAt,
    used: false,
    createdAt: Timestamp.now(),
  });
  return code;
}

export async function verifyOtp(
  userId: string,
  code: string,
): Promise<boolean> {
  try {
    const snap = await getDoc(doc(db, OTP_COLLECTION, userId));
    if (!snap.exists()) return false;

    const data = snap.data();
    if (data.used) return false;
    if (data.code !== code) return false;

    const now = Timestamp.now();
    if (now.toMillis() > data.expiresAt.toMillis()) return false;

    await setDoc(doc(db, OTP_COLLECTION, userId), { ...data, used: true });
    return true;
  } catch {
    return false;
  }
}

export async function cleanupOtp(userId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, OTP_COLLECTION, userId));
  } catch {
    // ignore cleanup errors
  }
}
