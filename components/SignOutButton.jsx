import { signOut } from "firebase/auth";
import { useRouter } from "expo-router";
import { TouchableOpacity, Modal, View, Text } from "react-native";
import { styles } from "../assets/styles/home.styles";
import { auth } from "../src/firebase/config"; 
import { useState } from "react";

export const SignOutButton = () => {
  const router = useRouter();
  const [isConfirmModalVisible, setIsConfirmModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState(null);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const handleSignOut = () => {
    setIsConfirmModalVisible(true);
  };

  const handleCancel = () => {
    if (isSigningOut) return;
    setIsConfirmModalVisible(false);
  };

  const performSignOut = async () => {
    try {
      setIsSigningOut(true);
      await signOut(auth);
      setIsConfirmModalVisible(false);
      router.replace("/sign-in");
    } catch (error) {
      console.error("Error signing out:", error);
      setIsConfirmModalVisible(false);
      setErrorMessage("Not possible to end sessions. Try again");
    } finally {
      setIsSigningOut(false);
    }
  };

  return (
    <View>
      <TouchableOpacity onPress={handleSignOut} style={styles.triggerButton}>
        <Text style={styles.triggerText}>Leave Account</Text>
      </TouchableOpacity>

      {/* 1. Modal de confirmação de logout */}
      <Modal
        visible={isConfirmModalVisible}
        transparent
        animationType="fade"
        onRequestClose={handleCancel}
      >
        <View style={styles.backdrop}>
          <View style={styles.card}>
            <Text style={styles.title}>Leave Account?</Text>
            <Text style={styles.message}>
              Are you sure you want to finish your current section?
            </Text>

            <View style={styles.actions}>
              <TouchableOpacity
                onPress={handleCancel}
                disabled={isSigningOut}
                style={styles.cancelButton}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                onPress={performSignOut}
                disabled={isSigningOut}
                style={[styles.confirmButton, isSigningOut && styles.disabledButton]}
              >
                <Text style={styles.confirmText}>
                  {isSigningOut ? "Leaving..." : "Leave"}
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* 2. Modal personalizado de erro */}
      <Modal
        visible={Boolean(errorMessage)}
        transparent
        animationType="fade"
        onRequestClose={() => setErrorMessage(null)}
      >
        <View style={styles.backdrop}>
          <View style={styles.card}>
            <Text style={styles.errorTitle}>Ops, something went wrong</Text>
            <Text style={styles.message}>{errorMessage}</Text>

            <View style={styles.actions}>
              <TouchableOpacity
                onPress={() => setErrorMessage(null)}
                style={styles.confirmButton}
              >
                <Text style={styles.confirmText}>Understood</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
};