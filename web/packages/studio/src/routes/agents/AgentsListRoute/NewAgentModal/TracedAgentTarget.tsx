// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { FormField, RadioGroup, Stack, Text, TextInput } from '@nvidia/foundations-react-core';
import type { FC } from 'react';

export const ImportTarget = {
  Existing: 'existing',
  New: 'new',
} as const;

export type ImportTarget = (typeof ImportTarget)[keyof typeof ImportTarget];

interface TracedAgentTargetProps {
  /** Agents the files name that are already registered. */
  existingAgents: readonly string[];
  /** Agents the files name that are not registered yet. */
  newAgents: readonly string[];
  target: ImportTarget;
  onTargetChange: (target: ImportTarget) => void;
  newName: string;
  onNewNameChange: (name: string) => void;
  newNameError?: string;
  disabled?: boolean;
}

const quoteList = (names: readonly string[]) => {
  const quoted = names.map((name) => `"${name}"`);
  if (quoted.length <= 1) {
    return quoted.join('');
  }
  return `${quoted.slice(0, -1).join(', ')} and ${quoted[quoted.length - 1]}`;
};

const NewNameField: FC<
  Pick<TracedAgentTargetProps, 'newName' | 'onNewNameChange' | 'newNameError' | 'disabled'> & {
    label: string;
    help?: string;
  }
> = ({ label, help, newName, onNewNameChange, newNameError, disabled }) => (
  <FormField
    slotLabel={label}
    slotHelp={help}
    status={newNameError ? 'error' : undefined}
    slotError={newNameError}
  >
    <TextInput value={newName} onValueChange={onNewNameChange} disabled={disabled} />
  </FormField>
);

/** What Register does with the selected trace files, and the name to use when that needs one. */
export const TracedAgentTarget: FC<TracedAgentTargetProps> = ({
  existingAgents,
  newAgents,
  target,
  onTargetChange,
  newName,
  onNewNameChange,
  newNameError,
  disabled,
}) => {
  if (existingAgents.length > 0) {
    const one = existingAgents.length === 1;
    const alsoNew =
      newAgents.length > 0 && target === ImportTarget.Existing
        ? ` ${quoteList(newAgents)} will be registered as new.`
        : '';
    return (
      <Stack gap="density-md" data-testid="existing-agent-choice">
        <FormField
          slotLabel="Agent"
          labelable={false}
          slotHelp={`${quoteList(existingAgents)} ${one ? 'is' : 'are'} already registered.${alsoNew}`}
        >
          <RadioGroup
            name="import-target"
            aria-label="Agent"
            value={target}
            onValueChange={(value) => onTargetChange(value as ImportTarget)}
            disabled={disabled}
            items={[
              {
                value: ImportTarget.Existing,
                children: one
                  ? `Add to ${quoteList(existingAgents)}`
                  : 'Add to the existing agents',
              },
              { value: ImportTarget.New, children: 'Register as a new agent' },
            ]}
          />
        </FormField>
        {target === ImportTarget.New ? (
          <NewNameField
            label="New agent name"
            newName={newName}
            onNewNameChange={onNewNameChange}
            newNameError={newNameError}
            disabled={disabled}
          />
        ) : null}
      </Stack>
    );
  }

  if (newAgents.length === 0) {
    return (
      <NewNameField
        label="Agent name"
        help="These files don't name an agent, so their records are registered under this name."
        newName={newName}
        onNewNameChange={onNewNameChange}
        newNameError={newNameError}
        disabled={disabled}
      />
    );
  }

  return (
    <FormField
      slotLabel={newAgents.length === 1 ? 'Agent' : 'Agents'}
      labelable={false}
      slotHelp="Named in these files and registered as new."
      data-testid="traced-agents-to-register"
    >
      <Text kind="body/regular/sm">{newAgents.join(', ')}</Text>
    </FormField>
  );
};
