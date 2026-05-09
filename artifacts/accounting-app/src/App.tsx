import Home from "@/pages/home";
import { Toaster } from "@/components/ui/toaster";
import { LanguageProvider } from "@/lib/i18n";

function App() {
  return (
    <LanguageProvider>
      <Home />
      <Toaster />
    </LanguageProvider>
  );
}

export default App;
