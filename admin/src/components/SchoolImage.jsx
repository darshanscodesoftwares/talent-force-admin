import { useState } from "react";
import { FaSchool } from "react-icons/fa";

export default function SchoolImage({ src, alt, className, style }) {
  const [failedSource, setFailedSource] = useState(null);

  if (!src || src === failedSource) {
    return <FaSchool className={className} role="img" aria-label={alt || "School"} />;
  }

  return (
    <img
      src={src}
      alt={alt}
      className={className}
      style={style}
      onError={() => setFailedSource(src)}
    />
  );
}
