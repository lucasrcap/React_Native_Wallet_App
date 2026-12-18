import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
  orderBy,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "../src/firebase/config"; 

const transactionsRef = collection(db, "transactions");

export async function getTransactionsByUserId(userId) {
  const q = query(
    transactionsRef,
    where("user_id", "==", userId),
    orderBy("created_at", "desc")
  );

  const snapshot = await getDocs(q);
  return snapshot.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  }));
}

export async function createTransaction({ title, amount, category, user_id }) {
  const numericAmount = Number(amount);

  if (!title || !user_id || !category || Number.isNaN(numericAmount)) {
    throw new Error("All fields are required and amount must be valid");
  }

  const docRef = await addDoc(transactionsRef, {
    user_id,
    title,
    amount: numericAmount,
    category,
    created_at: serverTimestamp(),
  });

  return {
    id: docRef.id,
    user_id,
    title,
    amount: numericAmount,
    category,
  };
}

export async function deleteTransaction(id) {
  if (!id) {
    throw new Error("Invalid transaction ID");
  }

  await deleteDoc(doc(db, "transactions", String(id)));
}

export async function getSummaryByUserId(userId) {
  const q = query(transactionsRef, where("user_id", "==", userId));
  const snapshot = await getDocs(q);

  let balance = 0;
  let income = 0;
  let expenses = 0;

  snapshot.forEach((item) => {
    const value = Number(item.data().amount) || 0;
    balance += value;
    if (value > 0) income += value;
    if (value < 0) expenses += value;
  });

  return { balance, income, expenses };
}