import React, { useEffect, useRef, useState } from "react";
import noneImage from "../../assets/none_image.jpg";

export function ProductImage({ src, name, className = "tgo-pimg" }) {
  const [imgSrc, setImgSrc] = useState(src || noneImage);
  const [isFallback, setIsFallback] = useState(!src);
  const [loaded, setLoaded] = useState(false);
  const imgRef = useRef(null);

  useEffect(() => {
    setImgSrc(src || noneImage);
    setIsFallback(!src);
    setLoaded(false);
  }, [src]);

  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [imgSrc]);

  return (
    <div
      className={`${className} ${loaded ? "ready" : "loading"}`}
      style={isFallback ? { backgroundColor: "#ffffff" } : undefined}
    >
      <img
        ref={imgRef}
        src={imgSrc}
        alt={name || "Product"}
        loading="lazy"
        decoding="async"
        style={
          isFallback
            ? {
                objectFit: "contain",
                padding: className === "tgo-thumb" ? "6px" : "16px",
                backgroundColor: "#ffffff",
              }
            : undefined
        }
        onLoad={() => setLoaded(true)}
        onError={() => {
          if (imgSrc !== noneImage) {
            setImgSrc(noneImage);
            setIsFallback(true);
          }
          setLoaded(true);
        }}
      />
    </div>
  );
}

export function CircleAvatar({ src, fallback }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) return fallback;

  return (
    <img
      src={src}
      alt=""
      loading="lazy"
      decoding="async"
      onError={() => setFailed(true)}
      style={{
        width: "100%",
        height: "100%",
        objectFit: "cover",
        display: "block",
      }}
    />
  );
}