export const env = {
  accountId: process.env.ACCOUNTID!,
  region: process.env.AWS_REGION!,
  agentRuntimeArn: process.env.AGENT_RUNTIME_ARN!,
  resource: {
    prefix: "prod",
  },
  vpc: {
    name: "myvpc",
    cidr: "10.0.0.0/16",
    azs: {
      az1: "ap-northeast-1a",
      az2: "ap-northeast-1c",
    },
  },
  subnet: {
    publicCidrAZ1: "10.0.10.0/24",
    privateCidrAZ1: "10.0.12.0/24",
  },
};
