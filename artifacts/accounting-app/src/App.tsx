import Home from "@/pages/home";
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from "@/lib/i18n";
import { ThemeProvider } from "@/lib/theme";
import { PinProvider } from "@/lib/pin";
import { PinLock } from "@/components/layout/pin-lock";

function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <PinProvider>
          <PinLock />
          <Home />
          <Toaster />
        </PinProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}

export default App;
