// SPDX-FileCopyrightText: Copyright (c) 2026 NVIDIA CORPORATION & AFFILIATES. All rights reserved.
// SPDX-License-Identifier: Apache-2.0

import { agentsGetAgent, getAgentsGetAgentQueryKey } from '@nemo/sdk/generated/agents/agents';
import { useQueries } from '@tanstack/react-query';
import { useMemo } from 'react';

/** The subset of `names` that are registered agents in `workspace`. */
export const useRegisteredAgentNames = (
  workspace: string,
  names: readonly string[],
  enabled: boolean
): readonly string[] => {
  // A 404 is the expected answer for a new name, so these must not retry.
  const lookups = useQueries({
    queries: names.map((name) => ({
      queryKey: getAgentsGetAgentQueryKey(workspace, name),
      queryFn: () => agentsGetAgent(workspace, name),
      enabled: enabled && !!workspace,
      retry: false,
    })),
  });

  return useMemo(() => names.filter((_, index) => lookups[index]?.isSuccess), [names, lookups]);
};
