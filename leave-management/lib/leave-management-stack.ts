import * as cdk from 'aws-cdk-lib';
import { Construct } from 'constructs';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as apigateway from 'aws-cdk-lib/aws-apigateway';
import * as logs from 'aws-cdk-lib/aws-logs';
import { NodejsFunction } from 'aws-cdk-lib/aws-lambda-nodejs';
import * as path from 'path';

interface LeaveManagementStackProps extends cdk.StackProps {
  environment: string;
}

export class LeaveManagementStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props: LeaveManagementStackProps) {
    super(scope, id, props);

    const { environment } = props;
    const project = 'lm';

    /**
     * ==============================
     * DynamoDB Table
     * ==============================
     */
    const table = new dynamodb.Table(this, 'LeaveTable', {
      tableName: `${project}-leave-table-${environment}`,
      partitionKey: {
        name: 'PK',
        type: dynamodb.AttributeType.STRING,
      },
      sortKey: {
        name: 'SK',
        type: dynamodb.AttributeType.STRING,
      },
      billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    /**
     * ==============================
     * Lambda Factory (NodejsFunction)
     * ==============================
     */
    const createLambda = (name: string, entryFile: string) => {
      const fn = new NodejsFunction(this, `${name}Function`, {
        functionName: `${project}-${name}-handler-${environment}`,
        entry: path.join(__dirname, entryFile),
        handler: 'handler',
        runtime: lambda.Runtime.NODEJS_22_X,
        architecture: lambda.Architecture.ARM_64,
        memorySize: 256,
        timeout: cdk.Duration.seconds(30),
        logRetention: logs.RetentionDays.ONE_MONTH,
        environment: {
          TABLE_NAME: table.tableName,
        },
        bundling: {
          externalModules: [],
        },
      });

      table.grantReadWriteData(fn);
      return fn;
    };

    /**
     * ==============================
     * Lambda Functions
     * ==============================
     * IMPORTANT:
     * entry path must point to your .ts file
     */
    const createLeave = createLambda(
      'create-leave',
      '../lambda/leave/create/index.ts'
    );

    const approveLeave = createLambda(
      'approve-leave',
      '../lambda/leave/approve/index.ts'
    );

    const rejectLeave = createLambda(
      'reject-leave',
      '../lambda/leave/reject/index.ts'
    );

    const cancelLeave = createLambda(
      'cancel-leave',
      '../lambda/leave/cancel/index.ts'
    );

    const getLeave = createLambda(
      'get-leave',
      '../lambda/leave/get/index.ts'
    );

    const listLeaves = createLambda(
      'list-leaves',
      '../lambda/leave/list/index.ts'
    );

    /**
     * ==============================
     * API Gateway
     * ==============================
     */
    const api = new apigateway.RestApi(this, 'LeaveApi', {
      restApiName: `${project}-apigw-${environment}`,
      deployOptions: {
        stageName: environment,
        tracingEnabled: true,
      },
      defaultCorsPreflightOptions: {
        allowOrigins: apigateway.Cors.ALL_ORIGINS,
        allowMethods: apigateway.Cors.ALL_METHODS,
        allowHeaders: apigateway.Cors.DEFAULT_HEADERS,
      },
    });

    const v1 = api.root.addResource('v1');
    const leaves = v1.addResource('leaves');

    /**
     * Routes
     */

    // POST /v1/leaves
    leaves.addMethod(
      'POST',
      new apigateway.LambdaIntegration(createLeave)
    );

    // GET /v1/leaves
    leaves.addMethod(
      'GET',
      new apigateway.LambdaIntegration(listLeaves)
    );

    const leaveById = leaves.addResource('{id}');

    // GET /v1/leaves/{id}
    leaveById.addMethod(
      'GET',
      new apigateway.LambdaIntegration(getLeave)
    );

    // PATCH /v1/leaves/{id}/approve
    leaveById
      .addResource('approve')
      .addMethod(
        'PATCH',
        new apigateway.LambdaIntegration(approveLeave)
      );

    // PATCH /v1/leaves/{id}/reject
    leaveById
      .addResource('reject')
      .addMethod(
        'PATCH',
        new apigateway.LambdaIntegration(rejectLeave)
      );

    // PATCH /v1/leaves/{id}/cancel
    leaveById
      .addResource('cancel')
      .addMethod(
        'PATCH',
        new apigateway.LambdaIntegration(cancelLeave)
      );
  }
}