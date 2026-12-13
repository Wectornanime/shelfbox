import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import { registerSW } from "virtual:pwa-register";
import { toast } from "@heroui/react";

import App from "./App.tsx";
import { Provider } from "./provider.tsx";

import "@/styles/globals.css";
import MobileLayout from "@/ui/layouts/mobileLayout.tsx";

const UPDATE_CHECK_INTERVAL = 60 * 60 * 1000;

if ("serviceWorker" in navigator) {
  let updateToastId: string | undefined;
  let updatingToastId: string | undefined;
  let isUpdating = false;
  let isUpdateCheckConfigured = false;

  const updateSW = registerSW({
    immediate: true,

    onOfflineReady() {
      toast.info("ShelfBox está pronto para uso offline.");
    },

    onNeedRefresh() {
      if (updateToastId || isUpdating) return;

      updateToastId = toast.info("Nova versão disponível.", {
        actionProps: {
          children: "Atualizar",
          onPress: () => {
            void updateApp();
          },
        },
        description:
          "Uma nova versão do ShelfBox está disponível. Atualize agora ou feche para atualizar depois.",
        timeout: 0,
        onClose: () => {
          updateToastId = undefined;
        },
      });
    },

    onRegisteredSW(_swUrl, registration) {
      if (!registration || isUpdateCheckConfigured) return;

      isUpdateCheckConfigured = true;

      const checkForUpdate = () => {
        if (document.visibilityState === "visible") {
          void registration.update().catch(() => undefined);
        }
      };

      window.addEventListener("focus", checkForUpdate);
      document.addEventListener("visibilitychange", checkForUpdate);
      window.setInterval(checkForUpdate, UPDATE_CHECK_INTERVAL);
    },

    onRegisterError(error) {
      globalThis.console.error(
        "[ShelfBox PWA] Não foi possível registrar o service worker.",
        error,
      );
    },
  });

  async function updateApp() {
    if (isUpdating) return;

    isUpdating = true;

    if (updateToastId) {
      toast.close(updateToastId);
      updateToastId = undefined;
    }

    updatingToastId = toast.info("Atualizando ShelfBox...", {
      description: "Aguarde enquanto carregamos a nova versão.",
      isLoading: true,
      timeout: 0,
    });

    try {
      await updateSW(true);
    } catch (error) {
      isUpdating = false;

      if (updatingToastId) {
        toast.close(updatingToastId);
        updatingToastId = undefined;
      }

      toast.danger("Erro ao atualizar o ShelfBox.", {
        description:
          error instanceof Error
            ? error.message
            : "Não foi possível atualizar o aplicativo.",
      });
    }
  }
}

async function bootstrap() {
  if (import.meta.env.DEV) {
    try {
      const { setupDevSeed } = await import("./dev/seed");

      await setupDevSeed();
    } catch (error) {
      globalThis.console.error(
        "[ShelfBox Dev] Não foi possível preparar o seed de desenvolvimento.",
        error,
      );
    }
  }

  ReactDOM.createRoot(document.getElementById("root")!).render(
    <React.StrictMode>
      <BrowserRouter>
        <Provider>
          <MobileLayout>
            <App />
          </MobileLayout>
        </Provider>
      </BrowserRouter>
    </React.StrictMode>,
  );
}

void bootstrap();
