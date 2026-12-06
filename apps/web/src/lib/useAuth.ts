"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { getUser, getToken, type AuthUser } from "@/lib/api";

export function useAuth(redirect = true) {
  const router = useRouter();
  const [user, setUser] = useState<AuthUser | null>(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const u = getUser();
    const t = getToken();
    if (!u || !t) {
      if (redirect) router.push("/login");
      setReady(true);
      return;
    }
    setUser(u);
    setReady(true);
  }, [redirect, router]);

  return { user, ready };
}
