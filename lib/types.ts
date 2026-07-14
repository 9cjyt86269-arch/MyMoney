export type TxnType = "income" | "expense";

export interface Transaction {
  id: string | number;
  type: TxnType;
  amount: number;
  category: string;
  note: string;
  /** ISO date string: YYYY-MM-DD */
  date: string;
}

/** payload ที่ส่งไปบันทึกลง Google Sheet ผ่าน Apps Script */
export interface NewTransaction {
  type: TxnType;
  amount: number;
  category: string;
  note: string;
  date: string;
}

export interface CategoryMeta {
  name: string;
  emoji: string;
  color: string;
}

export interface LiffProfile {
  userId: string;
  displayName: string;
  pictureUrl?: string;
}
