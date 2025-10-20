"use client";

import { useInView } from "framer-motion";
import { useRef } from "react";

const LayoutEffect = ({
  children,
  className = "",
  isInviewState = {
    trueState: "opacity-100 scale-100 translate-y-0",
    falseState: "opacity-0 scale-75 translate-y-10",
  },
}) => {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-50px" }); // muncul sedikit sebelum masuk viewport

  return (
    <div
      ref={ref}
      className={`${className} transition-all duration-700 ease-out transform ${
        isInView ? isInviewState.trueState : isInviewState.falseState
      }`}
    >
      {children}
    </div>
  );
};

export default LayoutEffect;
