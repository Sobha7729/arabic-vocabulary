
"use client";

import { useState } from "react";
import { createPortal } from "react-dom";

type Message = {
  role: "user" | "assistant";
  content: string;
};

type ParrotChatProps = {
  bubbleVisible: boolean;
  fact: string;
  isOpen: boolean;
  onClose: () => void;
  onOpen: () => void;
};

export default function ParrotChat({
  bubbleVisible,
  fact,
  isOpen,
  onClose,
  onOpen,
}: ParrotChatProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleSend() {
    const text = input.trim();

    if (!text || isLoading) return;

    const userMessage: Message = {
      role: "user",
      content: text,
    };

    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setInput("");
    setError("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          messages: nextMessages,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "请求失败，请稍后再试。");
      }

      if (typeof data.reply !== "string" || !data.reply.trim()) {
        throw new Error("耶奇暂时没有生成回复，请再试一次。");
      }

      setMessages((previous) => [
        ...previous,
        {
          role: "assistant",
          content: data.reply,
        },
      ]);
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "网络连接失败，请稍后再试。"
      );
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <>
      {/* 耶奇旁边的两个漫画气泡 */}
      {bubbleVisible && !isOpen && (
        <div className="absolute left-[205px] top-[20px] z-50 flex w-[320px] flex-col gap-3">

          {/* 上方：随机知识气泡 */}
          <div className="relative w-[320px] max-w-[calc(100vw-260px)] rounded-[22px] border-2 border-slate-700 bg-white px-4 py-3 text-sm leading-7 text-slate-700 shadow-md">
            {fact}

            <span className="absolute -left-[9px] top-6 h-4 w-4 rotate-45 border-b-2 border-l-2 border-slate-700 bg-white" />
          </div>

          {/* 下方：聊天入口气泡 */}
          <button
            type="button"
            onClick={onOpen}
            className="relative self-start rounded-[22px] border-2 border-slate-700 bg-white px-5 py-3 text-sm font-semibold text-slate-700 shadow-md transition hover:scale-105"
          >
            和耶奇聊聊吧！

            <span className="absolute -left-[9px] top-4 h-4 w-4 rotate-45 border-b-2 border-l-2 border-slate-700 bg-white" />
          </button>
        </div>
      )}

      {/* 聊天窗口：通过 Portal 独立挂载到 body */}
      {isOpen &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed bottom-4 right-4 z-[9999] flex h-[460px] max-h-[calc(100dvh-32px)] w-[340px] max-w-[calc(100vw-32px)] flex-col overflow-hidden rounded-2xl border border-emerald-100 bg-white shadow-xl">

            {/* 标题 */}
            <div className="flex items-center justify-between bg-emerald-600 px-4 py-3 text-white">
              <div>
                <h2 className="font-semibold">和耶奇聊一聊</h2>
                <p className="mt-0.5 text-xs text-emerald-100">
                  你的阿拉伯语学习伙伴
                </p>
              </div>

              <button
                type="button"
                onClick={onClose}
                aria-label="关闭聊天窗口"
                className="text-2xl leading-none transition hover:scale-110"
              >
                ×
              </button>
            </div>

            {/* 消息区域 */}
            <div className="flex flex-1 flex-col gap-3 overflow-y-auto bg-emerald-50/40 p-4">
              {messages.length === 0 && (
                <div className="mt-8 text-center">
                  <p className="text-3xl">🦜</p>
                  <p className="mt-3 font-medium text-slate-700">
                    أهلاً وسهلاً！
                  </p>
                  <p className="mt-2 text-sm text-slate-500">
                    你好！有什么阿拉伯语问题想和我讨论吗？
                  </p>
                </div>
              )}

              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`max-w-[85%] whitespace-pre-wrap rounded-2xl px-3 py-2 text-sm ${
                    message.role === "user"
                      ? "self-end rounded-br-sm bg-emerald-600 text-white"
                      : "self-start rounded-bl-sm bg-white text-slate-700 shadow-sm"
                  }`}
                >
                  {message.content}
                </div>
              ))}

              {/* AI 思考状态 */}
              {isLoading && (
                <div className="self-start rounded-2xl rounded-bl-sm bg-white px-3 py-2 text-sm text-slate-500 shadow-sm">
                  耶奇正在思考……
                </div>
              )}

              {/* 错误提示 */}
              {error && (
                <div className="self-start rounded-xl bg-red-50 px-3 py-2 text-sm text-red-600">
                  {error}
                </div>
              )}
            </div>

            {/* 输入区域 */}
            <form
              className="flex items-center gap-2 border-t border-slate-100 bg-white p-3"
              onSubmit={(event) => {
                event.preventDefault();
                handleSend();
              }}
            >
              <input
                value={input}
                onChange={(event) => setInput(event.target.value)}
                placeholder="输入你想说的话..."
                disabled={isLoading}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 outline-none placeholder:text-slate-400 focus:border-emerald-500 disabled:bg-slate-50"
              />

              <button
                type="submit"
                disabled={!input.trim() || isLoading}
                className="rounded-xl bg-emerald-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                发送
              </button>
            </form>
          </div>,
          document.body
        )}
    </>
  );
}
