import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as lambda from 'aws-cdk-lib/aws-lambda';
// import * as sqs from 'aws-cdk-lib/aws-sqs';

export interface ApiLiveAgentChatStackProps extends cdk.StackProps {
   chatLambdaArn: string;
 }

export class ApiLiveAgentChatStack extends cdk.Stack {
  public readonly api: apigateway.RestApi

  constructor(scope: Construct, id: string, props: ApiLiveAgentChatStackProps) {
    super(scope, id, props);

    this.api = new apigateway.RestApi(this, 'live-agent-rest-api-gateway-id', {
      restApiName: 'live-agent-rest-api-gateway-name',      
    });

    const chatLambda = lambda.Function.fromFunctionArn(this, 'ChatLambda', props.chatLambdaArn);
    const chatIntegration = new apigateway.LambdaIntegration(chatLambda, {
      responseTransferMode: apigateway.ResponseTransferMode.STREAM
    });

    const chatResource = this.api.root.addResource('chat');
    chatResource.addMethod('POST', chatIntegration);

    // The code that defines your stack goes here

    // example resource
    // const queue = new sqs.Queue(this, 'LiveAgentChatQueue', {
    //   visibilityTimeout: cdk.Duration.seconds(300)
    // });
  }
}
