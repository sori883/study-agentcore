from bedrock_agentcore import BedrockAgentCoreApp
from strands import Agent

app = BedrockAgentCoreApp()
agent = Agent(
    # システムプロンプトを指定
    system_prompt="日本語に翻訳してください。",
    # モデルを指定
    model="anthropic.claude-3-5-sonnet-20240620-v1:0"
)

@app.entrypoint
async def invoke(payload, context):
    """Your AI agent function with streaming support"""
    user_message = payload.get("prompt", "Hello! How can I help you today?")
    
    # ストリーミング
    agent_stream = agent.stream_async(user_message)
    
    # イベントをyieldする
    async for event in agent_stream:
        if "event" in event:
            yield event

if __name__ == "__main__":
    app.run()