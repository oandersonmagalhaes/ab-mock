import { MatchResult } from '../value-objects/MatchResult';

export class PathMatcher {
  match(pattern: string, pathname: string): MatchResult {
    if (!pattern || !pathname) {
      return MatchResult.failure();
    }

    // Handle wildcard matching
    if (pattern.endsWith('/*')) {
      const basePattern = pattern.slice(0, -2);
      if (pathname.startsWith(basePattern)) {
        return MatchResult.success();
      }
      return MatchResult.failure();
    }

    // Split paths into segments
    const patternSegments = pattern.split('/').filter(Boolean);
    const pathSegments = pathname.split('/').filter(Boolean);

    if (patternSegments.length !== pathSegments.length) {
      return MatchResult.failure();
    }

    const params: Record<string, string> = {};

    for (let i = 0; i < patternSegments.length; i++) {
      const patternSegment = patternSegments[i];
      const pathSegment = pathSegments[i];

      if (patternSegment.startsWith(':')) {
        // Parameter segment
        const paramName = patternSegment.slice(1);
        params[paramName] = pathSegment;
      } else if (patternSegment !== pathSegment) {
        // Static segment mismatch
        return MatchResult.failure();
      }
    }

    return MatchResult.success(params);
  }
}
