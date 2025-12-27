import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as nodejs from 'aws-cdk-lib/aws-lambda-nodejs';
import * as iam from 'aws-cdk-lib/aws-iam';
import { Construct } from 'constructs';
import * as path from 'path';

export interface LambdaStackProps extends cdk.StackProps {
  environment?: { [key: string]: string };
}

export class LambdaStack extends cdk.Stack {
  public readonly functions: { [key: string]: lambda.Function } = {};

  constructor(scope: Construct, id: string, props?: LambdaStackProps) {
    super(scope, id, props);


    // Configurações comuns para todas as funções Lambda
    const defaultProps: Partial<nodejs.NodejsFunctionProps> = {
      runtime: lambda.Runtime.NODEJS_22_X,
      memorySize: 128,
      timeout: cdk.Duration.seconds(30),
      bundling: {
        minify: true,
        sourceMap: true,
      },
    };

    // Método helper para criar funções Lambda
    this.createLambda = (name: string, handlerPath: string, customProps?: Partial<nodejs.NodejsFunctionProps>) => {
      const lambdaCreated = new nodejs.NodejsFunction(this, name, {
        ...defaultProps,
        ...customProps,
        entry: path.join(__dirname, '..', 'src', 'lambdas', handlerPath),
        handler: 'handler',
        functionName: name,
        durableConfig: { executionTimeout: cdk.Duration.hours(1), retentionPeriod: cdk.Duration.days(30) },
        role: new iam.Role(this, `${name}-role`, {
          assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
          managedPolicies: [
            iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole')
          ]
        })
      });

      

      // Add explicit permission for API Gateway to invoke this Lambda
      lambdaCreated.addPermission(`${name}-apigateway-permission`, {
        principal: new iam.ServicePrincipal('apigateway.amazonaws.com'),
        action: 'lambda:InvokeFunction'
      });

      this.functions[name] = lambdaCreated;
      return lambdaCreated;
    };


  }

  // Método público para criar funções Lambda
  public createLambda: (
    name: string,
    handlerPath: string,
    customProps?: Partial<nodejs.NodejsFunctionProps>
  ) => lambda.Function;
}
