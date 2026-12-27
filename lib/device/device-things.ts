import * as cdk from 'aws-cdk-lib';
import * as iot from 'aws-cdk-lib/aws-iot';
import { THING_NAMES } from '../shared/water-watcher-constants';

/**
 * デバイスのIoT ThingとIoTポリシー。
 * AWSコンソールで作られていたものを 2026-12-27 に `cdk import` で取り込んだ。
 * 証明書と、そのThing・ポリシーへのひも付けはCDK外（証明書の鍵は機器側にあるため）。
 * 実物が消えると機器が接続できなくなるので、すべて RETAIN。
 */
export const IOT_POLICY_NAME = 'Midori-Mon-WaterWatcher-Policy';

export function createDeviceThings(stack: cdk.Stack): void {
  for (const thingName of THING_NAMES) {
    const thing = new iot.CfnThing(stack, `Thing-${thingName}`, { thingName });
    thing.applyRemovalPolicy(cdk.RemovalPolicy.RETAIN);
  }

  const shadowTopic = (suffix: string) =>
    `arn:aws:iot:${stack.region}:${stack.account}:${suffix}`;
  const policy = new iot.CfnPolicy(stack, 'DevicePolicy', {
    policyName: IOT_POLICY_NAME,
    policyDocument: {
      Version: '2012-10-17',
      Statement: [
        {
          Sid: 'ConnectAsAttachedThingOnly',
          Effect: 'Allow',
          Action: 'iot:Connect',
          Resource: shadowTopic('client/${iot:Connection.Thing.ThingName}'),
          Condition: { Bool: { 'iot:Connection.Thing.IsAttached': 'true' } },
        },
        {
          Sid: 'PublishOwnShadowUpdateOnly',
          Effect: 'Allow',
          Action: 'iot:Publish',
          Resource: shadowTopic('topic/$aws/things/${iot:Connection.Thing.ThingName}/shadow/update'),
        },
        {
          Sid: 'SubscribeOwnShadowUpdateResponses',
          Effect: 'Allow',
          Action: 'iot:Subscribe',
          Resource: shadowTopic('topicfilter/$aws/things/${iot:Connection.Thing.ThingName}/shadow/update/#'),
        },
        {
          Sid: 'ReceiveOwnShadowUpdateResponses',
          Effect: 'Allow',
          Action: 'iot:Receive',
          Resource: shadowTopic('topic/$aws/things/${iot:Connection.Thing.ThingName}/shadow/update/#'),
        },
      ],
    },
  });
  policy.applyRemovalPolicy(cdk.RemovalPolicy.RETAIN);
}
