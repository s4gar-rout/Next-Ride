import { useState } from "react";

export default function FlipDigit({ digit }) {
  const [flipState, setFlipState] = useState({
    current: digit,
    previous: digit,
    flipId: 0,
  });

  if (digit !== flipState.current) {
    setFlipState({
      current: digit,
      previous: flipState.current,
      flipId: flipState.flipId + 1,
    });
  }

  const { current, previous, flipId } = flipState;
  const isAnimating = flipId > 0;

  return (
    <div className="nex-flip-digit" aria-hidden="true">
      {/* Static upper half: shows upcoming/current digit */}
      <div className="nex-flip-half nex-flip-half--top">
        <span className="nex-flip-num">{current}</span>
      </div>

      {/* Static lower half: shows previous digit until bottom flap settles */}
      <div className="nex-flip-half nex-flip-half--bottom">
        <span className="nex-flip-num">{isAnimating ? previous : current}</span>
      </div>

      {/* Animated 3D flaps (mounted only after a digit transition) */}
      {isAnimating && (
        <>
          <div
            key={`top-${flipId}`}
            className="nex-flip-flap nex-flip-flap--top"
          >
            <span className="nex-flip-num">{previous}</span>
          </div>

          <div
            key={`bottom-${flipId}`}
            className="nex-flip-flap nex-flip-flap--bottom"
          >
            <span className="nex-flip-num">{current}</span>
          </div>
        </>
      )}

      {/* Horizontal split hinge */}
      <div className="nex-flip-divider" />
    </div>
  );
}
