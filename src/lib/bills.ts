import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  setDoc,
  type Unsubscribe,
} from "firebase/firestore";
import { db } from "@/lib/firebase";

/**
 * Lectura real mensual guardada en Firestore en `users/{uid}/facturas/{mes}`.
 */
export interface MonthlyBill {
  id: string;
  /** Mes en formato YYYY-MM (ej. "2025-05"). */
  mes: string;
  luzKwh: number;
  luzImporte: number;
  aguaM3: number;
  aguaImporte: number;
  notas?: string;
  updatedAt: string;
}

export interface MonthlyBillInput {
  mes: string;
  luzKwh: number;
  luzImporte: number;
  aguaM3: number;
  aguaImporte: number;
  notas?: string;
}

export function subscribeUserBills(
  uid: string,
  onData: (bills: MonthlyBill[]) => void,
  onError?: (error: Error) => void
): Unsubscribe {
  const billsRef = collection(db, "users", uid, "facturas");

  return onSnapshot(
    billsRef,
    (snapshot) => {
      const list: MonthlyBill[] = snapshot.docs
        .map((docSnap) => {
          const data = docSnap.data() as Partial<MonthlyBill>;
          return {
            id: docSnap.id,
            mes: typeof data.mes === "string" ? data.mes : docSnap.id,
            luzKwh: Number(data.luzKwh) || 0,
            luzImporte: Number(data.luzImporte) || 0,
            aguaM3: Number(data.aguaM3) || 0,
            aguaImporte: Number(data.aguaImporte) || 0,
            notas: typeof data.notas === "string" ? data.notas : undefined,
            updatedAt:
              typeof data.updatedAt === "string"
                ? data.updatedAt
                : new Date().toISOString(),
          };
        })
        .sort((a, b) => b.mes.localeCompare(a.mes));
      onData(list);
    },
    (error) => {
      if (onError) onError(error);
    }
  );
}

export async function saveUserBill(
  uid: string,
  input: MonthlyBillInput
): Promise<void> {
  const safeMonth = input.mes.trim() || new Date().toISOString().slice(0, 7);
  const billRef = doc(db, "users", uid, "facturas", safeMonth);

  const payload: Omit<MonthlyBill, "id"> = {
    mes: safeMonth,
    luzKwh: Math.max(0, Number(input.luzKwh) || 0),
    luzImporte: Math.max(0, Number(input.luzImporte) || 0),
    aguaM3: Math.max(0, Number(input.aguaM3) || 0),
    aguaImporte: Math.max(0, Number(input.aguaImporte) || 0),
    updatedAt: new Date().toISOString(),
  };

  if (input.notas && input.notas.trim().length > 0) {
    payload.notas = input.notas.trim();
  }

  await setDoc(billRef, payload, { merge: true });
}

export async function deleteUserBill(
  uid: string,
  billId: string
): Promise<void> {
  const billRef = doc(db, "users", uid, "facturas", billId);
  await deleteDoc(billRef);
}

export async function deleteAllUserBills(uid: string): Promise<void> {
  const billsRef = collection(db, "users", uid, "facturas");
  const snapshot = await getDocs(billsRef);
  await Promise.all(snapshot.docs.map((item) => deleteDoc(item.ref)));
}

export function formatBillMonthLabel(mes: string): string {
  const [year, month] = mes.split("-").map(Number);
  if (!year || !month) return mes;
  const date = new Date(year, month - 1, 1);
  return new Intl.DateTimeFormat("es-ES", {
    month: "long",
    year: "numeric",
  }).format(date);
}
