import {
  collection,
  query,
  where,
  getDocs,
  getDoc,
  doc,
  addDoc,
  updateDoc,
  deleteDoc,
  Timestamp,
  type FirestoreError,
} from "firebase/firestore";
import { db } from "./firebase";

export type VaultItemType =
  | "password"
  | "apikey"
  | "creditcard"
  | "note"
  | "personal";

export interface VaultItem {
  id: string;
  userId: string;
  type: VaultItemType;
  name: string;
  data: Record<string, string>;
  favorite: boolean;
  createdAt: Date;
  updatedAt: Date;
}

export type VaultItemInput = Omit<VaultItem, "id" | "createdAt" | "updatedAt">;

const COLLECTION = "vault_items";

function firestoreDate(ts: Timestamp | null | undefined): Date {
  return ts?.toDate() ?? new Date();
}

function handleError(err: unknown): never {
  const msg =
    err && typeof err === "object" && "code" in err
      ? (err as FirestoreError).message
      : String(err);
  throw new Error(msg);
}

export async function listVaultItems(
  userId: string,
  type?: VaultItemType,
): Promise<VaultItem[]> {
  try {
    const constraints = [where("userId", "==", userId)];
    if (type) {
      constraints.push(where("type", "==", type));
    }
    const q = query(collection(db, COLLECTION), ...constraints);
    const snapshot = await getDocs(q);
    return snapshot.docs
      .map((d) => {
        const data = d.data();
        return {
          id: d.id,
          userId: data.userId as string,
          type: data.type as VaultItemType,
          name: data.name as string,
          data: (data.data ?? {}) as Record<string, string>,
          favorite: (data.favorite ?? false) as boolean,
          createdAt: firestoreDate(data.createdAt as Timestamp | null),
          updatedAt: firestoreDate(data.updatedAt as Timestamp | null),
        };
      })
      .sort((a, b) => b.updatedAt.getTime() - a.updatedAt.getTime());
  } catch (err) {
    handleError(err);
  }
}

export async function getVaultItem(id: string): Promise<VaultItem | null> {
  try {
    const snap = await getDoc(doc(db, COLLECTION, id));
    if (!snap.exists()) return null;
    const data = snap.data();
    return {
      id: snap.id,
      userId: data.userId as string,
      type: data.type as VaultItemType,
      name: data.name as string,
      data: (data.data ?? {}) as Record<string, string>,
      favorite: (data.favorite ?? false) as boolean,
      createdAt: firestoreDate(data.createdAt as Timestamp | null),
      updatedAt: firestoreDate(data.updatedAt as Timestamp | null),
    };
  } catch (err) {
    handleError(err);
  }
}

export async function createVaultItem(input: VaultItemInput): Promise<string> {
  try {
    const now = Timestamp.now();
    const docRef = await addDoc(collection(db, COLLECTION), {
      ...input,
      createdAt: now,
      updatedAt: now,
    });
    return docRef.id;
  } catch (err) {
    handleError(err);
  }
}

export async function updateVaultItem(
  id: string,
  updates: Partial<Pick<VaultItem, "name" | "data" | "favorite">>,
): Promise<void> {
  try {
    await updateDoc(doc(db, COLLECTION, id), {
      ...updates,
      updatedAt: Timestamp.now(),
    });
  } catch (err) {
    handleError(err);
  }
}

export async function deleteVaultItem(id: string): Promise<void> {
  try {
    await deleteDoc(doc(db, COLLECTION, id));
  } catch (err) {
    handleError(err);
  }
}
