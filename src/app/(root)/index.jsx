import { useRouter, useFocusEffect } from "expo-router";
import { FlatList, Image, RefreshControl, Text, TouchableOpacity, View, Modal } from "react-native";
import { SignOutButton } from "../../../components/SignOutButton";
import { useTransactions } from "../../../hooks/useTransactions"
import { useEffect, useState, useCallback } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase/config";
import { styles } from "../../../assets/styles/home.styles";
import { Ionicons } from "@expo/vector-icons";
import { PageLoader } from "../../../components/PageLoader"
import { BalanceCard } from "../../../components/BalanceCard";
import { NoTransactionsFound } from "../../../components/NoTransactionsFound";
import { TransactionItem } from "../../../components/TransactionItem";


export default function Page() {
  const router = useRouter();
  const [user, setUser] = useState(auth.currentUser);
  const [refreshing, setRefreshing] = useState(false);
  const [pendingDeleteId, setPendingDeleteId] = useState(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return unsubscribe;
  }, []);

  const { transactions, summary, isLoading, loadData, deleteTransaction } = useTransactions(
    user?.uid
  );

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  }, [loadData]);

  useFocusEffect(
    useCallback(() => {
      if (user?.uid) {
        loadData();
      }
    }, [user?.uid, loadData])
  );

  const handleDelete = (id) => {
    setPendingDeleteId(id);
  };

  const cancelDelete = () => {
    setPendingDeleteId(null);
  };

  const confirmDelete = async () => {
    const idToDelete = pendingDeleteId;
    setPendingDeleteId(null);
    if (idToDelete) {
      await deleteTransaction(idToDelete);
    }
  };

  if (!user || (isLoading && !refreshing)) return <PageLoader />;

  const username = user?.email ? user.email.split("@")[0] : "User";

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        {/* HEADER */}
        <View style={styles.header}>
          {/* LEFT */}
          <View style={styles.headerLeft}>
            <Image
              source={require("../../../assets/images/logo.png")}
              style={styles.headerLogo}
              resizeMode="contain"
            />
            <View style={styles.welcomeContainer}>
              <Text style={styles.welcomeText}>Welcome,</Text>
              <Text style={styles.usernameText}>{username}</Text>
            </View>
          </View>
          {/* RIGHT */}
          <View style={styles.headerRight}>
            <TouchableOpacity style={styles.addButton} onPress={() => router.push("/create")}>
              <Ionicons name="add" size={20} color="#FFF" />
              <Text style={styles.addButtonText}>Add</Text>
            </TouchableOpacity>
            <SignOutButton />
          </View>
        </View>
      </View>

      <FlatList
        style={styles.transactionsList}
        contentContainerStyle={styles.transactionsListContent}
        data={transactions}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => <TransactionItem item={item} onDelete={handleDelete} />}
        ListHeaderComponent={
          <>
            <BalanceCard summary={summary} />
            <View style={styles.transactionsHeaderContainer}>
              <Text style={styles.sectionTitle}>Recent Transactions</Text>
            </View>
          </>
        }
        ListEmptyComponent={<NoTransactionsFound />}
        showsVerticalScrollIndicator={false}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
      />

      <Modal
        visible={Boolean(pendingDeleteId)}
        transparent
        animationType="fade"
        onRequestClose={cancelDelete}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Delete Transaction</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete this transaction?
            </Text>

            <View style={styles.modalActions}>
              <TouchableOpacity onPress={cancelDelete} style={styles.modalButton}>
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={confirmDelete} style={styles.modalButton}>
                <Text style={styles.modalButtonText}>Delete</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}