import { BedrockAgentCoreClient, InvokeAgentRuntimeCommand } from "@aws-sdk/client-bedrock-agentcore";
import { NextRequest, NextResponse } from "next/server";

export async function POST(request: NextRequest) {
  try {
    const { content } = await request.json();

    if (!content || typeof content !== "string") {
      return NextResponse.json(
        { error: "コンテンツが必要です" },
        { status: 400 }
      );
    }

    const credentials = process.env.ACCESS_KEY_ID && process.env.SECRET_ACCESS_KEY ?
    { accessKeyId: process.env.ACCESS_KEY_ID, secretAccessKey: process.env.SECRET_ACCESS_KEY } :
    undefined; 

    // Bedrockのクライアント
    const client = new BedrockAgentCoreClient({
      region: process.env.AWS_REGION,
      credentials
    });

    // エージェントの実行コマンド
    const command = new InvokeAgentRuntimeCommand({
      runtimeSessionId: crypto.randomUUID(),
      agentRuntimeArn: process.env.AGENT_RUNTIME_ARN, // エージェントランタイムのARN
      qualifier: "DEFAULT", // Optional
      payload: new TextEncoder().encode(JSON.stringify({
        "prompt": content
      })),
    });

    // ストリーミングレスポンスを作成
    const response = await client.send(command);

    if (!response.response) {
      throw new Error("No response stream received");
    }

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        try {
          // responseストリームを非同期イテレータとして処理
          const responseStream = response.response;

          if (responseStream && Symbol.asyncIterator in responseStream) {
            for await (const chunk of responseStream) {
              if (chunk) {
                // チャンクをテキストにデコード
                const bytes = chunk instanceof Uint8Array ? chunk : new Uint8Array(chunk);
                const text = new TextDecoder().decode(bytes);
                console.log("Received raw chunk:", text);

                // JSONイベントをパース
                try {
                  const lines = text.split('\n');
                  for (const line of lines) {
                    if (line.startsWith('data: ')) {
                      const jsonStr = line.substring(6); // "data: " を除去
                      const event = JSON.parse(jsonStr);

                      // contentBlockDeltaイベントからテキストを抽出
                      if (event.event?.contentBlockDelta?.delta?.text) {
                        const deltaText = event.event.contentBlockDelta.delta.text;
                        console.log("Extracted text:", deltaText);
                        controller.enqueue(encoder.encode(deltaText));
                      }
                    }
                  }
                } catch (parseError) {
                  console.error("Parse error:", parseError);
                  // パースエラーは無視して続行
                }
              }
            }
          }
          console.log("Stream completed");
          controller.close();
        } catch (error) {
          console.error("Stream error:", error);
          controller.error(error);
        }
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
      },
    });
  } catch (error) {
    console.error("Error:", error);
    return NextResponse.json(
      { error: "レビューの生成に失敗しました" },
      { status: 500 }
    );
  }
}
