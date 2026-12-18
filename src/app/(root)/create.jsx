import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { useState } from "react";
import { collection, addDoc, serverTimestamp } from "firebase/firestore";
import { auth, db } from "../../firebase/config";
import { styles } from "../../../assets/styles/create.styles";
import { COLORS } from "../../../constants/colors";
import { Ionicons } from "@expo/vector-icons";

const CATEGORIES = [
  { id: "food", name: "Food & Drinks", icon: "fast-food" },
  { id: "shopping", name: "Shopping", icon: "cart" },
  { id: "transportation", name: "Transportation", icon: "car" },
  { id: "entertainment", name: "Entertainment", icon: "film" },
  { id: "bills", name: "Bills", icon: "receipt" },
  { id: "income", name: "Income", icon: "cash" },
  { id: "other", name: "Other", icon: "ellipsis-horizontal" },
];

const CreateScreen = () => {
  const router = useRouter();

  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("");
  const [isExpense, setIsExpense] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [feedbackModal, setFeedbackModal] = useState(null);

  const openFeedback = ({ title, message, variant = "error", onClose = null }) => {
    setFeedbackModal({ title, message, variant, onClose });
  };

  const closeFeedback = () => {
    const callback = feedbackModal?.onClose;
    setFeedbackModal(null);
    if (typeof callback === "function") {
      callback();
    }
  };

  const parseInputAmount = (raw) => {
    if (!raw) return NaN;
    const cleaned = String(raw).trim().replace(/\s+/g, "").replace(",", ".");
    if ((cleaned.match(/\./g) || []).length > 1) return NaN;
    return Number(cleaned);
  };

  const handleCreate = async () => {
    const user = auth.currentUser;
    if (!user) {
      openFeedback({
        title: "Error",
        message: "You need to be logged in to create a transaction.",
      });
      return;
    }

    const numericAmount = parseInputAmount(amount);

    // validations
    if (!title.trim()) {
      openFeedback({
        title: "Error",
        message: "Please, add a title to the transaction.",
      });
      return;
    }

    if (!amount || isNaN(numericAmount) || numericAmount <= 0) {
      openFeedback({
        title: "Error",
        message: "Please, insert a valid value.",
      });
      return;
    }

    if (!selectedCategory) {
      openFeedback({
        title: "Error",
        message: "Please, select a category.",
      });
      return;
    }

    setIsLoading(true);
    try {
      const formattedAmount = isExpense
        ? -Math.abs(numericAmount)
        : Math.abs(numericAmount);

      await addDoc(collection(db, "transactions"), {
        user_id: user.uid,
        title: title.trim(),
        amount: formattedAmount,
        category: selectedCategory,
        created_at: serverTimestamp(),
      });

      openFeedback({
        title: "Transaction Created",
        message: "Your transaction was succesfully saved.",
        variant: "success",
        onClose: () => router.back(),
      });
    } catch (error) {
      console.error("Error creating transaction:", error);
      openFeedback({
        title: "Error saving",
        message: error?.message || "Not possible to create transaction. Try again",
        variant: "error",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const isSuccess = feedbackModal?.variant === "success";

  return (
    <View style={styles.container}>
      {/* HEADER */}
      <View style={styles.header}>
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color={COLORS.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>New Transaction</Text>
        <TouchableOpacity
          style={[styles.saveButtonContainer, isLoading && styles.saveButtonDisabled]}
          onPress={handleCreate}
          disabled={isLoading}
        >
          <Text style={styles.saveButton}>{isLoading ? "Saving..." : "Save"}</Text>
          {!isLoading && <Ionicons name="checkmark" size={18} color={COLORS.primary} />}
        </TouchableOpacity>
      </View>

      <View style={styles.card}>
        <View style={styles.typeSelector}>
          {/* EXPENSE SELECTOR */}
          <TouchableOpacity
            style={[styles.typeButton, isExpense && styles.typeButtonActive]}
            onPress={() => setIsExpense(true)}
          >
            <Ionicons
              name="arrow-down-circle"
              size={22}
              color={isExpense ? COLORS.white : COLORS.expense}
              style={styles.typeIcon}
            />
            <Text style={[styles.typeButtonText, isExpense && styles.typeButtonTextActive]}>
              Expense
            </Text>
          </TouchableOpacity>

          {/* INCOME SELECTOR */}
          <TouchableOpacity
            style={[styles.typeButton, !isExpense && styles.typeButtonActive]}
            onPress={() => setIsExpense(false)}
          >
            <Ionicons
              name="arrow-up-circle"
              size={22}
              color={!isExpense ? COLORS.white : COLORS.income}
              style={styles.typeIcon}
            />
            <Text style={[styles.typeButtonText, !isExpense && styles.typeButtonTextActive]}>
              Income
            </Text>
          </TouchableOpacity>
        </View>

        {/* AMOUNT CONTAINER */}
        <View style={styles.amountContainer}>
          <Text style={styles.currencySymbol}>$</Text>
          <TextInput
            style={styles.amountInput}
            placeholder="0"
            placeholderTextColor={COLORS.textLight}
            value={amount}
            onChangeText={setAmount}
            keyboardType="numeric"
          />
        </View>

        {/* INPUT CONTAINER */}
        <View style={styles.inputContainer}>
          <Ionicons
            name="create-outline"
            size={22}
            color={COLORS.textLight}
            style={styles.inputIcon}
          />
          <TextInput
            style={styles.input}
            placeholder="Transaction Title"
            placeholderTextColor={COLORS.textLight}
            value={title}
            onChangeText={setTitle}
          />
        </View>

        {/* TITLE */}
        <Text style={styles.sectionTitle}>
          <Ionicons name="pricetag-outline" size={16} color={COLORS.text} /> Category
        </Text>

        <View style={styles.categoryGrid}>
          {CATEGORIES.map((category) => (
            <TouchableOpacity
              key={category.id}
              style={[
                styles.categoryButton,
                selectedCategory === category.name && styles.categoryButtonActive,
              ]}
              onPress={() => setSelectedCategory(category.name)}
            >
              <Ionicons
                name={category.icon}
                size={20}
                color={selectedCategory === category.name ? COLORS.white : COLORS.text}
                style={styles.categoryIcon}
              />
              <Text
                style={[
                  styles.categoryButtonText,
                  selectedCategory === category.name && styles.categoryButtonTextActive,
                ]}
              >
                {category.name}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {isLoading && (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color={COLORS.primary} />
        </View>
      )}

      {/* MODAL DE FEEDBACK (ERRO / SUCESSO) NO FIM DO RETURN */}
      <Modal
        visible={Boolean(feedbackModal)}
        transparent
        animationType="fade"
        onRequestClose={closeFeedback}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text
              style={[
                styles.modalTitle,
                isSuccess ? styles.modalSuccessTitle : styles.modalErrorTitle,
              ]}
            >
              {feedbackModal?.title || ""}
            </Text>

            <Text style={styles.modalMessage}>{feedbackModal?.message || ""}</Text>

            <View style={styles.modalActions}>
              <TouchableOpacity
                onPress={closeFeedback}
                style={[
                  styles.modalButton,
                  isSuccess ? styles.modalSuccessButton : styles.modalErrorButton,
                ]}
              >
                <Text style={styles.modalButtonText}>
                  {isSuccess ? "Continue" : "Got it"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};

export default CreateScreen;