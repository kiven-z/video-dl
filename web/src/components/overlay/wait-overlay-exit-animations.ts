/**
 * 等到浮层子树的退场动画结束；返回供 useEffect 清理时使用的取消函数
 */
export function waitOverlayExitAnimations(node: Element | null, onDone: () => void): () => void {
  let cancelled = false;

  const finish = () => {
    if (!cancelled) {
      onDone();
    }
  };

  const cancel = () => {
    cancelled = true;
  };

  if (!node) {
    finish();

    return cancel;
  }

  const animations = node.getAnimations({ subtree: true });

  if (animations.length === 0) {
    finish();

    return cancel;
  }

  void Promise.all(animations.map((animation) => animation.finished.catch(() => undefined))).then(finish);

  return cancel;
}
