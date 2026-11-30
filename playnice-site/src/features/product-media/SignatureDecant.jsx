import React, { useState } from "react";
import "./SignatureDecant.css";

export default function SignatureDecant({ image, name }) {
  const [assetFailed, setAssetFailed] = useState(false);
  if (assetFailed) return <img src={image} alt={name} />;
  return (
    <span className="pn-signature-decant">
      <img className="pn-signature-decant__original" src={image} alt={name} />
      <img className="pn-signature-decant__sample" src="/brand/playnice-signature-decant.webp" alt="" aria-hidden="true" draggable={false} onError={() => setAssetFailed(true)} />
    </span>
  );
}
