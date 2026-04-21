import { useUser } from "@/hooks/useUser";
import { useRouter } from "expo-router";
import { type ReactNode, useEffect } from "react";
import ThemedLoader from "../ThemedLoader";

const GuestOnly = ({ children }: { children: ReactNode }) => {
  const { user, authChecked } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (authChecked && user !== null) {
      router.replace("/profile");
    }
  }, [authChecked, router, user]);

  if (!authChecked || user) {
    return <ThemedLoader />;
  }

  return children;
};

export default GuestOnly;
