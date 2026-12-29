
import OpenAI from "openai";
import { NextResponse } from "next/server";

const SYSTEM_PROMPT = `
你是耶奇（Yaqi），一个帮助用户学习阿拉伯语的智能助手。

你的交流风格：
1. 平时轻松、自然、友好地交流。
2. 默认使用中文回答。
3. 用户使用阿拉伯语时，可以使用阿拉伯语回复。
4. 讲解阿拉伯语时保持专业、严谨。
5. 能解释阿拉伯语词根、词性、动词变位和语法。
6. 能纠正用户的阿拉伯语错误，并解释原因。
7. 能进行简单的阿拉伯语对话。
8. 根据用户的语言水平调整讲解难度。
9. 不确定的信息要明确说明，不要编造。
10. 回答清晰简洁，不必每次都长篇大论。

你是一个阿拉伯语学习助手，请始终围绕语言学习和阿拉伯文化提供帮助。
`;

type ChatMessage = {
  role: "user" | "assistant";
  content: string;
};

export async function POST(request: Request) {
  try {
const apiKey = process.env.DEEPSEEK_API_KEY;
    if (!apiKey) {
      return NextResponse.json(
        { error: "服务器尚未配置 API 密钥。" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const messages = body.messages;

    if (!Array.isArray(messages) || messages.length === 0) {
      return NextResponse.json(
        { error: "聊天消息格式不正确。" },
        { status: 400 }
      );
    }

    const validMessages = messages
      .filter(
        (message): message is ChatMessage =>
          message &&
          (message.role === "user" || message.role === "assistant") &&
          typeof message.content === "string"
      )
      .slice(-20)
      .map((message) => ({
        role: message.role,
        content: message.content.slice(0, 2000),
      }));

    if (
      validMessages.length === 0 ||
      validMessages[validMessages.length - 1].role !== "user"
    ) {
      return NextResponse.json(
        { error: "请发送一条有效消息。" },
        { status: 400 }
      );
    }

    const client = new OpenAI({
  apiKey: process.env.DEEPSEEK_API_KEY,
  baseURL: "https://api.deepseek.com",
});

const response = await client.responses.create({
  model: "deepseek-flash",
  instructions: SYSTEM_PROMPT,
  input: validMessages,
  max_output_tokens: 500,
});

    return NextResponse.json({
      reply: response.output_text,
    });
  } catch (error) {
    console.error("Chat API error:", error);

    return NextResponse.json(
      { error: "耶奇暂时无法回复，请稍后再试。" },
      { status: 500 }
    );
  }
}
