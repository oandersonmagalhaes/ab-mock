import { useState, useCallback, useRef } from 'react';
import { RuleData } from '@/types/rule';

export function useRuleState(
  initialRule: RuleData,
  onChange?: (rule: RuleData) => void
) {
  const [rule, setRule] = useState<RuleData>(initialRule);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const updateRule = useCallback((updates: Partial<RuleData>) => {
    setRule(currentRule => {
      const updatedRule = { ...currentRule, ...updates };
      onChangeRef.current?.(updatedRule);
      return updatedRule;
    });
  }, []);

  const updateName = useCallback(
    (name: string) => {
      updateRule({ name });
    },
    [updateRule]
  );

  const toggleEnabled = useCallback(() => {
    setRule(currentRule => {
      const updatedRule = { ...currentRule, enabled: !currentRule.enabled };
      onChangeRef.current?.(updatedRule);
      return updatedRule;
    });
  }, []);

  const updateProxySettings = useCallback(
    (proxyEnabled: boolean, proxyURL?: string) => {
      updateRule({ proxyEnabled, proxyURL });
    },
    [updateRule]
  );

  const updateResponseSettings = useCallback(
    (settings: {
      status?: number;
      delayMs?: number;
      headersJson?: string;
      bodyTemplate?: string;
    }) => {
      updateRule(settings);
    },
    [updateRule]
  );

  return {
    rule,
    updateRule,
    updateName,
    toggleEnabled,
    updateProxySettings,
    updateResponseSettings,
  };
}
