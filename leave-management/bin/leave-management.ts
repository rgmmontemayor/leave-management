#!/usr/bin/env node
import * as cdk from 'aws-cdk-lib';
import { LeaveManagementStack } from '../lib/leave-management-stack';

const app = new cdk.App();

const environment = app.node.tryGetContext('environment');

if (!environment) {
  throw new Error("Environment context is required. Use -context environment=dev");
}

new LeaveManagementStack(app, `leave-management-stack-${environment}`, {
  environment,
});