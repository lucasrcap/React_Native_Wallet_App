import { useEffect, useState } from "react";
import { Redirect } from "expo-router";
import { Stack } from "expo-router/stack";
import { onAuthStateChanged } from "firebase/auth";
import { auth } from "../../firebase/config";
import { useSegments } from "expo-router";

export default function Layout() {
  const [user, setUser] = useState(undefined); 
  const segments = useSegments();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });

    return unsubscribe;
  }, []);

  if (user === undefined) return null; 

  const inAuthGroup = segments[0] === "(auth)";

  if (!user && !inAuthGroup) {
    return <Redirect href="/sign-up" />;
  }

  if (user && inAuthGroup) {
    return <Redirect href="/" />;
  }

  return <Stack screenOptions={{ headerShown: false }} />;
}