import { useCallback, useEffect, useRef, useState } from "react";
import { Toaster, toast } from "sonner";
import { ChatHeader } from "./components/ChatHeader";
import { ChatInput } from "./components/ChatInput";
import { ChatMessageList } from "./components/ChatMessageList";
import { EmptyChat } from "./components/EmptyChat";
import { Sidebar } from "./components/Sidebar";
import { UploadDialog } from "./components/UploadDialog";
import {
  appendToken,
  addMessages,
  clearMessages,
  setMessageError,
  setDocumentName,
  setSending,
  updateMessage,
} from "./store/chatSlice";
import { checkHealth } from "./store/healthSlice";
import { useAppDispatch, useAppSelector } from "./store/hooks";
import { streamQuery } from "./lib/api";
import type { ChatMessage } from "./types/chat";

function App() {
  const dispatch = useAppDispatch();
  const fileName = useAppSelector((state) => state.chat.fileName);
  const messages = useAppSelector((state) => state.chat.messages);
  const isSending = useAppSelector((state) => state.chat.isSending);
  const healthStatus = useAppSelector((state) => state.health.status);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [input, setInput] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const bottomRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isSending]);

  const newChat = useCallback(() => {
    if (isSending) {
      toast.info("Stop the current response before starting a new chat");
      return;
    }

    dispatch(clearMessages());
  }, [dispatch, isSending]);

  const send = useCallback(
    async (text = input) => {
      const query = text.trim();
      if (!query || isSending) return;

      setInput("");
      const userMessage: ChatMessage = {
        id: crypto.randomUUID(),
        role: "user",
        content: query,
      };
      const assistantId = crypto.randomUUID();

      dispatch(
        addMessages([
          userMessage,
          {
            id: assistantId,
            role: "assistant",
            content: "",
            sources: [],
            streaming: true,
          },
        ]),
      );
      dispatch(setSending(true));

      const controller = new AbortController();
      abortRef.current = controller;
      let receivedError = false;

      try {
        await streamQuery(
          query,
          {
            onSources: (sources) => {
              dispatch(
                updateMessage({ id: assistantId, changes: { sources } }),
              );
            },
            onToken: (token) => {
              dispatch(appendToken({ id: assistantId, token }));
            },
            onDone: () => {
              dispatch(
                updateMessage({
                  id: assistantId,
                  changes: { streaming: false },
                }),
              );
            },
            onError: (message) => {
              receivedError = true;
              toast.error(message);
              dispatch(setMessageError({ id: assistantId, content: message }));
            },
          },
          controller.signal,
        );

        if (receivedError) return;
      } catch (error) {
        if (error instanceof Error && error.name === "AbortError") {
          dispatch(
            updateMessage({
              id: assistantId,
              changes: { streaming: false },
            }),
          );
          return;
        }

        const message =
          error instanceof Error ? error.message : "Unable to get an answer";
        toast.error(message);
        dispatch(
          setMessageError({
            id: assistantId,
            content: `Sorry, I couldn't complete that request. ${message}`,
          }),
        );
      } finally {
        dispatch(setSending(false));
        abortRef.current = null;
      }
    },
    [dispatch, input, isSending],
  );

  const stop = useCallback(() => {
    abortRef.current?.abort();
  }, []);

  const openUpload = useCallback(() => {
    setUploadOpen(true);
  }, []);

  const closeUpload = useCallback((open: boolean) => {
    setUploadOpen(open);
  }, []);

  const toggleSidebar = useCallback(() => {
    setSidebarOpen((open) => !open);
  }, []);

  const handleUploadReady = useCallback(
    (name: string) => {
      dispatch(setDocumentName(name));
      toast.success("You can now ask questions about your document");
    },
    [dispatch],
  );

  const handleHealthCheck = useCallback(async () => {
    try {
      await dispatch(checkHealth()).unwrap();
    } catch (error) {
      toast.error(
        typeof error === "string" ? error : "Backend health check failed",
      );
    }
  }, [dispatch]);

  return (
    <div className="flex h-screen min-h-[600px] overflow-hidden bg-background">
      <Toaster theme="dark" position="top-right" richColors />
      <UploadDialog
        open={uploadOpen}
        onOpenChange={closeUpload}
        onReady={handleUploadReady}
      />

      {sidebarOpen && (
        <Sidebar
          fileName={fileName}
          onNewChat={newChat}
          onUpload={openUpload}
        />
      )}

      <main className="flex min-w-0 flex-1 flex-col">
        <ChatHeader
          sidebarOpen={sidebarOpen}
          healthCheckPending={healthStatus === "checking"}
          healthCheckSucceeded={healthStatus === "succeeded"}
          onToggleSidebar={toggleSidebar}
          onHealthCheck={handleHealthCheck}
          onUpload={openUpload}
        />

        <section className="scrollbar-thin flex-1 overflow-y-auto">
          <div className="mx-auto flex min-h-full w-full max-w-4xl flex-col px-4 py-8 md:px-8">
            {messages.length === 0 ? (
              <EmptyChat
                fileName={fileName}
                onUpload={openUpload}
                onSuggestion={send}
              />
            ) : (
              <ChatMessageList messages={messages} />
            )}
            <div ref={bottomRef} />
          </div>
        </section>

        <ChatInput
          input={input}
          fileName={fileName}
          busy={isSending}
          onInputChange={setInput}
          onSend={send}
          onStop={stop}
        />
      </main>
    </div>
  );
}

export default App;
