import { useState, useCallback, useRef } from 'react';
import { RuleData } from '@/types/rule';

export function useRuleState(
  initialRule: RuleData,
  onChange?: (rule: RuleData) => void
) {
  const [rule, setRule] = useState<RuleData>(initialRule);
  const onChangeRef = useRef(onChange);
  const debounceTimeoutRef = useRef<NodeJS.Timeout | undefined>(undefined);
  onChangeRef.current = onChange;

  const prevInitialRuleRef = useRef(initialRule);

  if (prevInitialRuleRef.current !== initialRule) {
    prevInitialRuleRef.current = initialRule;
    setRule(initialRule);
  }

  const debouncedOnChange = useCallback((newRule: RuleData) => {
    if (debounceTimeoutRef.current) {
      clearTimeout(debounceTimeoutRef.current);
    }

    debounceTimeoutRef.current = setTimeout(() => {
      onChangeRef.current?.(newRule);
    }, 300); // 300ms debounce
  }, []);

  const updateRule = useCallback(
    (updates: Partial<RuleData>) => {
      setRule(currentRule => {
        const newRule = { ...currentRule, ...updates };
        debouncedOnChange(newRule);
        return newRule;
      });
    },
    [debouncedOnChange]
  );

  const updateName = useCallback(
    (name: string) => {
      updateRule({ name });
    },
    [updateRule]
  );

  const toggleEnabled = useCallback(() => {
    setRule(currentRule => {
      const newRule = { ...currentRule, enabled: !currentRule.enabled };
      debouncedOnChange(newRule);
      return newRule;
    });
  }, [debouncedOnChange]);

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
