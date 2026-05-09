import { createContext, useContext, useState, useEffect } from "react";

type PinContextType = {
  isEnabled: boolean;
  isLocked: boolean;
  setPin: (pin: string) => void;
  removePin: () => void;
  unlock: (pin: string) => boolean;
  lock: () => void;
};

const PinContext = createContext<PinContextType | null>(null);

const PIN_KEY = "accounting-pin-hash";

function simpleHash(s: string): string {
  let h = 0;
  for (let i = 0; i < s.length; i++) {
    h = (Math.imul(31, h) + s.charCodeAt(i)) | 0;
  }
  return h.toString(16);
}

export function PinProvider({ children }: { children: React.ReactNode }) {
  const [pinHash, setPinHash] = useState<string | null>(() =>
    localStorage.getItem(PIN_KEY)
  );
  const [isLocked, setIsLocked] = useState(() => !!localStorage.getItem(PIN_KEY));

  useEffect(() => {
    if (pinHash) {
      localStorage.setItem(PIN_KEY, pinHash);
    } else {
      localStorage.removeItem(PIN_KEY);
    }
  }, [pinHash]);

  const setPin = (pin: string) => {
    const hash = simpleHash(pin);
    setPinHash(hash);
    setIsLocked(false);
  };

  const removePin = () => {
    setPinHash(null);
    setIsLocked(false);
  };

  const unlock = (pin: string): boolean => {
    if (!pinHash) return true;
    const correct = simpleHash(pin) === pinHash;
    if (correct) setIsLocked(false);
    return correct;
  };

  const lock = () => {
    if (pinHash) setIsLocked(true);
  };

  return (
    <PinContext.Provider
      value={{ isEnabled: !!pinHash, isLocked, setPin, removePin, unlock, lock }}
    >
      {children}
    </PinContext.Provider>
  );
}

export function usePin() {
  const ctx = useContext(PinContext);
  if (!ctx) throw new Error("usePin must be used within PinProvider");
  return ctx;
}
