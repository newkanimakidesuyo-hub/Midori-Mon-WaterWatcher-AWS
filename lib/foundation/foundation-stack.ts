import * as cdk from 'aws-cdk-lib';
import * as dynamodb from 'aws-cdk-lib/aws-dynamodb';
import { Construct } from 'constructs';
import {
  BATTERY_TABLE_NAME,
  MOISTURE_TABLE_NAME,
  TEMPERATURE_TABLE_NAME,
} from '../shared/water-watcher-constants';

/**
 * センサー記録のDynamoDBテーブル。
 * AWSコンソールで作られていたものを 2026-12-27 に `cdk import` で取り込んだ。
 * 設定は取り込み時点の実物に合わせている（PITRは水分テーブルだけ有効）。
 * device / graph スタックは、引き続きテーブル名で参照する。
 */
export class FoundationStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    for (const [id, tableName, pitr] of [
      ['MoistureSensorTable', MOISTURE_TABLE_NAME, true],
      ['DeviceBatteryTable', BATTERY_TABLE_NAME, false],
      ['TemperatureSensorTable', TEMPERATURE_TABLE_NAME, false],
    ] as const) {
      new dynamodb.Table(this, id, {
        tableName,
        partitionKey: { name: 'thing_name', type: dynamodb.AttributeType.STRING },
        sortKey: { name: 'timestamp', type: dynamodb.AttributeType.STRING },
        billingMode: dynamodb.BillingMode.PAY_PER_REQUEST,
        pointInTimeRecoverySpecification: { pointInTimeRecoveryEnabled: pitr },
        removalPolicy: cdk.RemovalPolicy.RETAIN,
      });
    }
  }
}
