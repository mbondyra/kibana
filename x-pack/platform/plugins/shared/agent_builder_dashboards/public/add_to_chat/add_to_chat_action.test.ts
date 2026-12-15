/*
 * Copyright Elasticsearch B.V. and/or licensed to Elasticsearch B.V. under one
 * or more contributor license agreements. Licensed under the Elastic License
 * 2.0; you may not use this file except in compliance with the Elastic License
 * 2.0.
 */

import { BehaviorSubject } from 'rxjs';
import type { AnalyticsServiceStart } from '@kbn/core/public';
import { createAddToChatAction, type AddToChatActionDeps } from './add_to_chat_action';

const createAction = () =>
  createAddToChatAction({
    agentBuilder: {
      getAgentBuilderAccess: jest
        .fn()
        .mockResolvedValue({ hasRequiredLicense: true, hasLlmConnector: true }),
    } as unknown as AddToChatActionDeps['agentBuilder'],
    analytics: { reportEvent: jest.fn() } as unknown as AnalyticsServiceStart,
    dashboardAppApi$: new BehaviorSubject(undefined),
  });

const isCompatible = (embeddable: unknown) => createAction().isCompatible?.({ embeddable });

const createPanel = (overrides: Record<string, unknown> = {}) => ({
  uuid: 'panel-1',
  type: 'vega',
  serializeState: () => ({}),
  applySerializedState: jest.fn(),
  anyStateChange$: new BehaviorSubject(undefined),
  latestState$: new BehaviorSubject({}),
  ...overrides,
});

describe('createAddToChatAction isCompatible()', () => {
  it('shows on a chart panel', async () => {
    expect(await isCompatible(createPanel())).toBe(true);
  });

  it('hides on a control panel', async () => {
    const control = createPanel({ type: 'options_list_control', isPinnable: true });

    expect(await isCompatible(control)).toBe(false);
  });
});
