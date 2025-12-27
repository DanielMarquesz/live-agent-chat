import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import { LambdaStack } from './lambda-stack';
import { ApiLiveAgentChatStack } from './api-live-agent-chat-stack';

export interface ApiGatewayStackProps extends cdk.StackProps {
  lambdaStack: LambdaStack
}

export class MainStack {
  constructor(app: cdk.App, props: ApiGatewayStackProps) {

    const chatLambda = props.lambdaStack.createLambda('chat', 'index.handler.js', {
      handler: 'handler',
    })

    // Create API Gateway Stack
    new ApiLiveAgentChatStack(app, 'ApiLiveAgentChatStack', {
      chatLambdaArn: chatLambda.functionArn,
    }).addDependency(props.lambdaStack)
  }
}
