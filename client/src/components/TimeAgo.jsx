import React from "react";
import { useNow } from "../hooks/useNow";
import { formatTime } from "../utils/formatTime";

const TimeAgo = React.memo(({ date }) => {
  const now = useNow();

  return (
    <span className="text-xs opacity-70">
      {formatTime(date, now)}
    </span>
  );
});

export default TimeAgo;