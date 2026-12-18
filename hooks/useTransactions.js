import { useState, useCallback } from "react";
import { Alert } from "react-native";
import {
  collection,
  getDocs,
  deleteDoc,
  doc,
  query,
  where,
} from "firebase/firestore";
import { db } from "../src/firebase/config";

export function useTransactions(userId) {
  const [transactions, setTransactions] = useState([]);
  const [summary, setSummary] = useState({
    balance: 0,
    income: 0,
    expenses: 0,
  });
  const [isLoading, setIsLoading] = useState(true);

  const calculateSummary = (items) => {
    let income = 0;
    let expenses = 0;

    for (const item of items) {
      const val = Number(item.amount) || 0;
      if (val > 0) {
        income += val;
      } else if (val < 0) {
        expenses += Math.abs(val);
      }
    }

    setSummary({
      balance: income - expenses,
      income,
      expenses,
    });
  };

  const loadData = useCallback(async () => {
    if (!userId) {
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    try {
      const q = query(
        collection(db, "transactions"),
        where("user_id", "==", userId),
      );

      const snapshot = await getDocs(q);
      const list = snapshot.docs
        .map((item) => ({
          id: item.id,
          ...item.data(),
        }))
        .sort((a, b) => {
          const timeA = a.created_at?.toMillis ? a.created_at.toMillis() : 0;
          const timeB = b.created_at?.toMillis ? b.created_at.toMillis() : 0;
          return timeB - timeA;
        });

      setTransactions(list);
      calculateSummary(list);
    } catch (error) {
      console.error("Error loading transactions:", error);
      Alert.alert("Error", "Could not load transactions");
    } finally {
      setIsLoading(false);
    }
  }, [userId]);

  const deleteTransaction = useCallback(async (id) => {
    if (!id) return;
    try {
      await deleteDoc(doc(db, "transactions", id));
      setTransactions((prev) => {
        const updated = prev.filter((item) => item.id !== id);
        calculateSummary(updated);
        return updated;
      });
    } catch (error) {
      console.error("Error deleting transaction:", error);
      Alert.alert("Error", "Could not delete transaction");
    }
  }, []);

  return {
    transactions,
    summary,
    isLoading,
    loadData,
    deleteTransaction,
  };
}