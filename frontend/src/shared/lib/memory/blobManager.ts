/**
 * Strict ObjectURL lifecycle tracker bound to sessionId.
 * Prevents RAM leaks during 12+ hour wedding booth operation.
 */
class BlobUrlRegistry {
  private readonly urlsBySession = new Map<string, Set<string>>();
  private readonly globalUrls = new Set<string>();

  create(blob: Blob, sessionId: string): string {
    const url = URL.createObjectURL(blob);
    let sessionSet = this.urlsBySession.get(sessionId);
    if (!sessionSet) {
      sessionSet = new Set<string>();
      this.urlsBySession.set(sessionId, sessionSet);
    }
    sessionSet.add(url);
    this.globalUrls.add(url);
    return url;
  }

  revokeUrl(url: string): void {
    if (!this.globalUrls.has(url)) {
      return;
    }
    URL.revokeObjectURL(url);
    this.globalUrls.delete(url);
    for (const [sessionId, set] of this.urlsBySession.entries()) {
      if (set.delete(url) && set.size === 0) {
        this.urlsBySession.delete(sessionId);
      }
    }
  }

  revokeSessionUrls(sessionId: string): number {
    const sessionSet = this.urlsBySession.get(sessionId);
    if (!sessionSet) {
      return 0;
    }
    let count = 0;
    for (const url of sessionSet) {
      URL.revokeObjectURL(url);
      this.globalUrls.delete(url);
      count += 1;
    }
    this.urlsBySession.delete(sessionId);
    return count;
  }

  revokeAll(): number {
    let count = 0;
    for (const url of this.globalUrls) {
      URL.revokeObjectURL(url);
      count += 1;
    }
    this.globalUrls.clear();
    this.urlsBySession.clear();
    return count;
  }

  getActiveCount(): number {
    return this.globalUrls.size;
  }

  getSessionCount(sessionId: string): number {
    return this.urlsBySession.get(sessionId)?.size ?? 0;
  }
}

export const blobManager = new BlobUrlRegistry();
