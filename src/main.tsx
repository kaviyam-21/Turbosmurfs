
  import { createRoot } from "react-dom/client";
  import App from "./App.tsx";
  import "./index.css";
  import { AuthProvider } from "./hooks/useAuth.tsx";
  import { DataStoreProvider } from "./hooks/useDataStore.tsx";

  createRoot(document.getElementById("root")!).render(
    <AuthProvider>
      <DataStoreProvider>
        <App />
      </DataStoreProvider>
    </AuthProvider>
  );
  