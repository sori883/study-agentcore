# プロジェクト構成

```
study_agentcore/
├── agentcore/          # Bedrock AgentCore
│   └── agent.py        # AgentCoreエージェントの実装
├── frontend/           # Next.js フロントエンド
└── cdk/                # フロントエンドをデプロイするCK
```


# AgentCore実行手順

## 参考
https://aws.github.io/bedrock-agentcore-starter-toolkit/user-guide/runtime/quickstart.html

## パッケージインストール
```
# パッケージ追加する場合
uv add bedrock-agentcore strands-agents bedrock-agentcore-starter-toolkit
# またはインストール
uv sync
```

## 仮想環境のアクティベーション
```
. .venv/bin/activate
```

## ローカルで実行
```
uv run agent.py
```

※AWSクレデンシャルの設定も必要です。
```
aws configure
# または
aws configure sso
```

環境変数に設定すると楽です
```
export AWS_DEFAULT_PROFILE=your_profile_name
```

## デプロイ
### エージェント設定
```
agentcore configure -e agent.py -r ap-northeast-1

# 実行後色々出てくるけど、全部デフォルト値
```

`.bedrock_agentcore.yaml`が生成されます。
アカウントIDが記載されているので注意！！

### デプロイ
```
agentcore launch
```

## クリーンアップ
```
agentcore destroy
```


# フロントエンド
## セットアップ
`frontend/.env` ファイルを作成し、以下の環境変数を設定してください：

```
AWS_REGION=your_region
AGENT_RUNTIME_ARN=your_agent_runtime_arn
# 以下はローカル開発時にBedrockを実行するために必要です。
# AWSアクセスキーを設定してください。
ACCESS_KEY_ID=your_access_key_id
SECRET_ACCESS_KEY=your_secret_access_key
```

## 依存関係のインストール
```
cd frontend
pnpm install
```

### ローカル開発

```
cd frontend
pnpm run dev
```

# フロントエンド
## セットアップ
`cdk/.env` ファイルを作成し、以下の環境変数を設定してください：

```
AWS_REGION=your_region
AGENT_RUNTIME_ARN=your_agent_runtime_arn
# 以下はローカル開発時にBedrockを実行するために必要です。
# AWSアクセスキーを設定してください。
ACCESS_KEY_ID=your_access_key_id
SECRET_ACCESS_KEY=your_secret_access_key
```

## 依存関係のインストール
```
cd cdk
pnpm install
```

## デプロイ

```
cd cdk
pnpm run deploy
```

## デプロイされるリソース

- **VPC**: カスタム VPC (10.0.0.0/16)
  - パブリックサブネット (10.0.10.0/24)
  - プライベートサブネット (10.0.12.0/24)
- **VPC Endpoint**: Bedrock Agent Runtime 用のインターフェースエンドポイント
- **Lambda 関数**: Next.js アプリケーションをホスト
- **CloudFront ディストリビューション**: グローバル配信
- **セキュリティグループ**: 適切なアクセス制御