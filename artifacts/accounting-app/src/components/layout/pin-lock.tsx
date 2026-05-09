import { useState, useEffect } from "react";
import { usePin } from "@/lib/pin";
import { useLang } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { Lock, Unlock, Delete, ShieldAlert, KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

// Shared Numpad Component
function Numpad({
  pin,
  setPin,
  maxLength = 4,
  error,
}: {
  pin: string;
  setPin: (p: string) => void;
  maxLength?: number;
  error?: boolean;
}) {
  const handlePress = (key: string) => {
    if (key === "back") {
      setPin(pin.slice(0, -1));
    } else if (pin.length < maxLength) {
      setPin(pin + key);
    }
  };

  return (
    <div className={cn("flex flex-col items-center gap-6", error && "animate-[shake_0.4s]")}>
      <style>{`
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          20%, 60% { transform: translateX(-5px); }
          40%, 80% { transform: translateX(5px); }
        }
      `}</style>
      
      <div className="flex justify-center gap-4 mb-4" dir="ltr">
        {Array.from({ length: maxLength }).map((_, i) => (
          <div
            key={i}
            className={cn(
              "w-4 h-4 rounded-full border-2 transition-all duration-200",
              i < pin.length
                ? "bg-primary border-primary scale-110"
                : "bg-transparent border-muted-foreground/30"
            )}
          />
        ))}
      </div>

      <div className="grid grid-cols-3 gap-4 sm:gap-6" dir="ltr">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((n) => (
          <button
            key={n}
            onClick={() => handlePress(n.toString())}
            className="w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center text-2xl font-medium bg-background hover:bg-muted transition-colors active:scale-95 shadow-sm border border-border"
          >
            {n}
          </button>
        ))}
        <div className="w-16 h-16 sm:w-18 sm:h-18" /> {/* Empty spot */}
        <button
          onClick={() => handlePress("0")}
          className="w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center text-2xl font-medium bg-background hover:bg-muted transition-colors active:scale-95 shadow-sm border border-border"
        >
          0
        </button>
        <button
          onClick={() => handlePress("back")}
          className="w-16 h-16 sm:w-18 sm:h-18 rounded-full flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors active:scale-95 bg-background shadow-sm border border-border"
        >
          <Delete className="w-7 h-7" />
        </button>
      </div>
    </div>
  );
}

export function PinLock() {
  const { isLocked, unlock } = usePin();
  const { t } = useLang();
  const [pin, setPin] = useState("");
  const [error, setError] = useState(false);

  useEffect(() => {
    if (pin.length === 4) {
      const success = unlock(pin);
      if (!success) {
        setError(true);
        setTimeout(() => {
          setPin("");
          setError(false);
        }, 400);
      } else {
        setPin("");
      }
    }
  }, [pin, unlock]);

  if (!isLocked) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/80 backdrop-blur-xl bg-gradient-to-br from-background via-background/95 to-primary/5">
      <div className="flex flex-col items-center w-full max-w-md p-8 animate-in fade-in zoom-in-95 duration-300">
        <div className="mb-8 flex flex-col items-center text-center">
          <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-6 shadow-inner border border-primary/20">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <h1 className="text-3xl font-bold tracking-tight mb-2">{t.appName}</h1>
          <p className={cn("text-lg", error ? "text-destructive" : "text-muted-foreground")}>
            {error ? t.pinWrong : t.pinSubtitle}
          </p>
        </div>

        <Numpad pin={pin} setPin={setPin} error={error} />
      </div>
    </div>
  );
}

export function PinSettings() {
  const { isEnabled, setPin, removePin, lock } = usePin();
  const { t } = useLang();
  const { toast } = useToast();
  
  const [open, setOpen] = useState(false);
  const [step, setStep] = useState<"enter" | "confirm" | "remove">("enter");
  const [firstPin, setFirstPin] = useState("");
  const [currentPin, setCurrentPin] = useState("");
  const [error, setError] = useState(false);

  const resetFlow = () => {
    setFirstPin("");
    setCurrentPin("");
    setError(false);
    setStep("enter");
  };

  useEffect(() => {
    if (!open) {
      resetFlow();
    }
  }, [open]);

  useEffect(() => {
    if (currentPin.length === 4) {
      if (step === "enter") {
        setFirstPin(currentPin);
        setCurrentPin("");
        setStep("confirm");
      } else if (step === "confirm") {
        if (currentPin === firstPin) {
          setPin(currentPin);
          toast({ title: t.pinEnabled });
          setOpen(false);
        } else {
          setError(true);
          setTimeout(() => {
            setCurrentPin("");
            setError(false);
          }, 400);
        }
      } else if (step === "remove") {
        // Here we just test if it unlocks
        // We need a way to check if PIN is correct without unlocking globally.
        // Wait, the hook has unlock() which sets isLocked=false. 
        // For removal we can just remove it directly if they are already inside settings (which means app is unlocked).
        // The instructions say: "If PIN set: shows 'Remove PIN' button (confirm first)"
        // Let's just show a simple confirmation dialog for removal, no need to re-enter PIN if already unlocked.
      }
    }
  }, [currentPin, step, firstPin, setPin, t, toast]);

  const handleRemove = () => {
    removePin();
    toast({ title: t.pinDisabled });
    setOpen(false);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between p-4 border rounded-xl bg-card">
        <div className="flex items-center gap-4">
          <div className={cn("p-2 rounded-full", isEnabled ? "bg-primary/10 text-primary" : "bg-muted text-muted-foreground")}>
            {isEnabled ? <Lock className="w-5 h-5" /> : <Unlock className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="font-medium">{t.pinTitle}</h3>
            <p className="text-sm text-muted-foreground">
              {isEnabled ? t.pinEnabled : t.pinDisabled}
            </p>
          </div>
        </div>
        
        {isEnabled ? (
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => lock()}>
              <Lock className="w-4 h-4 mr-2" />
              {t.pinLock}
            </Button>
            <Button variant="destructive" size="sm" onClick={() => { setStep("remove"); setOpen(true); }}>
              <Delete className="w-4 h-4 mr-2" />
              {t.pinRemove}
            </Button>
          </div>
        ) : (
          <Button onClick={() => { setStep("enter"); setOpen(true); }}>
            <KeyRound className="w-4 h-4 mr-2" />
            {t.pinSetNew}
          </Button>
        )}
      </div>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-md">
          {step === "remove" ? (
            <>
              <DialogHeader>
                <DialogTitle>{t.pinRemove}</DialogTitle>
                <DialogDescription>
                  Are you sure you want to remove the PIN lock?
                </DialogDescription>
              </DialogHeader>
              <div className="flex justify-end gap-2 mt-4">
                <Button variant="outline" onClick={() => setOpen(false)}>{t.cancel}</Button>
                <Button variant="destructive" onClick={handleRemove}>{t.delete}</Button>
              </div>
            </>
          ) : (
            <>
              <DialogHeader>
                <DialogTitle className="text-center">
                  {step === "enter" ? t.pinSetTitle : t.pinConfirmTitle}
                </DialogTitle>
                <DialogDescription className={cn("text-center", error && "text-destructive font-medium")}>
                  {error ? t.pinMismatch : (step === "enter" ? t.pinSetSubtitle : "Please confirm your 4-digit PIN")}
                </DialogDescription>
              </DialogHeader>
              
              <div className="py-6">
                <Numpad pin={currentPin} setPin={setCurrentPin} error={error} />
              </div>
            </>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
