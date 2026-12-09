import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  orderBy,
  query,
  updateDoc,
} from "firebase/firestore";
import { db, isFirebaseConfigured } from "@/lib/firebase";

export type EnquiryStatus = "new" | "in_review" | "contacted" | "archived";

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  company: string;
  message: string;
  status: EnquiryStatus;
  notes?: string;
  createdAt: string;
}

export async function submitEnquiry(payload: {
  name: string;
  email: string;
  company: string;
  message: string;
}): Promise<string | null> {
  if (!isFirebaseConfigured || !db) {
    return null;
  }
  const ref = await addDoc(collection(db, "enquiries"), {
    name: payload.name.trim(),
    email: payload.email.trim(),
    company: payload.company.trim(),
    message: payload.message.trim(),
    status: "new",
    notes: "",
    createdAt: new Date().toISOString(),
  });
  return ref.id;
}

export async function getEnquiries(): Promise<Enquiry[]> {
  if (!isFirebaseConfigured || !db) {
    return [];
  }
  const q = query(collection(db, "enquiries"), orderBy("createdAt", "desc"));
  const snap = await getDocs(q);
  return snap.docs.map((d) => ({
    id: d.id,
    ...(d.data() as Omit<Enquiry, "id">),
  }));
}

export async function updateEnquiry(
  id: string,
  updates: Partial<Pick<Enquiry, "status" | "notes">>
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured.");
  }
  await updateDoc(doc(db, "enquiries", id), updates);
}

export async function deleteEnquiry(id: string): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    throw new Error("Firebase is not configured.");
  }
  await deleteDoc(doc(db, "enquiries", id));
}
