import { createContext, useContext, type ReactNode } from "react";

export type ToastVariant = "info" | "success" | "warning" | "error";

type Toast = { message: string; variant: ToastVariant } | null;

interface StoreValue {
  toast: Toast;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  return (
    <StoreContext.Provider value={{ toast: null }}>
      {children}
    </StoreContext.Provider>
  );
}

export function useStore() {
  const context = useContext(StoreContext);
  if (!context) throw new Error("useStore must be used inside StoreProvider");
  return context;
}
