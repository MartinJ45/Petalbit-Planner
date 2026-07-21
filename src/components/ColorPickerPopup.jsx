import { useRef, useEffect, useState, useCallback } from 'react';

// --- color math helpers -----------------------------------------------

function hsvToRgb(h, s, v) {
  const c = v * s;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return [
    Math.round((r + m) * 255),
    Math.round((g + m) * 255),
    Math.round((b + m) * 255)
  ];
}

function rgbToHsv(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;
  const s = max === 0 ? 0 : d / max;
  const v = max;
  return [h, s, v];
}

function toHex(r, g, b) {
  return '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('');
}

function hexToRgb(hex) {
  const m = /^#?([0-9a-f]{6})$/i.exec(hex.trim());
  if (!m) return null;
  return [
    parseInt(m[1].slice(0, 2), 16),
    parseInt(m[1].slice(2, 4), 16),
    parseInt(m[1].slice(4, 6), 16)
  ];
}

function getTextColor(hex) {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);

    const brightness = 0.299 * r + 0.587 * g + 0.114 * b;

    return brightness > 186 ? "#000000" : "#FFFFFF";
}

// --- component ----------------------------------------------------------

/**
 * ColorPickerPopup
 *
 * Canvas-based saturation/value square + hue slider, shown as an
 * absolutely-positioned popup. Render it once near the trigger element
 * (e.g. the color wheel icon) and control visibility with `open`.
 *
 * Props:
 *   open      - boolean, whether the popup is visible
 *   color     - current color as a hex string, e.g. "#3478f6"
 *   onChange  - (hex: string) => void, called live while dragging
 *   onClose   - () => void, called on outside click / Escape / Select / Cancel
 *   anchorRef - ref to the element the popup should appear next to (optional)
 */
export default function ColorPickerPopup({ open, color, onChange, onClose, anchorRef }) {
  const svRef = useRef(null);
  const hueRef = useRef(null);
  const popupRef = useRef(null);

  const [hue, setHue] = useState(0);
  const [sat, setSat] = useState(1);
  const [val, setVal] = useState(1);
  const [hexInput, setHexInput] = useState(color || '#3478f6');

  const draggingSV = useRef(false);
  const draggingHue = useRef(false);

  const SV_W = 200, SV_H = 140, HUE_W = 200, HUE_H = 8;

  // Sync incoming color prop -> internal hsv state, but only when the
  // popup transitions from closed to open. Re-running this on every
  // `color` change would create a feedback loop: dragging updates hue/sat/val
  // -> onChange updates the parent's `color` -> that flows back in here ->
  // the hex/hsv round trip (lossy due to rounding) nudges hue slightly ->
  // which fires onChange again, forever.
  useEffect(() => {
    if (!open) return;
    if (!color) return;
    const rgb = hexToRgb(color);
    if (rgb) {
      const [h, s, v] = rgbToHsv(...rgb);
      setHue(h);
      setSat(s);
      setVal(v);
      setHexInput(color);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  const currentHex = useCallback(() => {
    const [r, g, b] = hsvToRgb(hue, sat, val);
    return toHex(r, g, b);
  }, [hue, sat, val]);

  const drawSV = useCallback(() => {
    const canvas = svRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const [r, g, b] = hsvToRgb(hue, 1, 1);

    ctx.fillStyle = `rgb(${r},${g},${b})`;
    ctx.fillRect(0, 0, SV_W, SV_H);

    const whiteGrad = ctx.createLinearGradient(0, 0, SV_W, 0);
    whiteGrad.addColorStop(0, 'rgba(255,255,255,1)');
    whiteGrad.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = whiteGrad;
    ctx.fillRect(0, 0, SV_W, SV_H);

    const blackGrad = ctx.createLinearGradient(0, 0, 0, SV_H);
    blackGrad.addColorStop(0, 'rgba(0,0,0,0)');
    blackGrad.addColorStop(1, 'rgba(0,0,0,1)');
    ctx.fillStyle = blackGrad;
    ctx.fillRect(0, 0, SV_W, SV_H);

    const x = sat * SV_W;
    const y = (1 - val) * SV_H;
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x, y, 6, 0, Math.PI * 2);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }, [hue, sat, val]);

  const drawHue = useCallback(() => {
    const canvas = hueRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const grad = ctx.createLinearGradient(0, 0, HUE_W, 0);
    for (let i = 0; i <= 360; i += 30) {
      grad.addColorStop(i / 360, `hsl(${i},100%,50%)`);
    }
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, HUE_W, HUE_H);

    const x = (hue / 360) * HUE_W;
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 3;
    ctx.strokeRect(x - 2, 0, 4, HUE_H);
    ctx.strokeStyle = 'rgba(0,0,0,0.4)';
    ctx.lineWidth = 1;
    ctx.strokeRect(x - 2, 0, 4, HUE_H);
  }, [hue]);

  useEffect(() => {
    if (!open) return;
    drawSV();
    drawHue();
  }, [open, drawSV, drawHue]);

  useEffect(() => {
    setHexInput(currentHex());
    if (onChange) onChange(currentHex());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [hue, sat, val]);

  const svPointerToState = (e) => {
    const rect = svRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    let x = (clientX - rect.left) / rect.width;
    let y = (clientY - rect.top) / rect.height;
    x = Math.max(0, Math.min(1, x));
    y = Math.max(0, Math.min(1, y));
    setSat(x);
    setVal(1 - y);
  };

  const huePointerToState = (e) => {
    const rect = hueRef.current.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    let x = (clientX - rect.left) / rect.width;
    x = Math.max(0, Math.min(1, x));
    setHue(x * 360);
  };

  // global drag listeners while dragging
  useEffect(() => {
    const onMove = (e) => {
      if (draggingSV.current) svPointerToState(e);
      if (draggingHue.current) huePointerToState(e);
    };
    const onUp = () => {
      draggingSV.current = false;
      draggingHue.current = false;
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
    window.addEventListener('touchmove', onMove);
    window.addEventListener('touchend', onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend', onUp);
    };
  }, []);

  // close on outside click / Escape
  useEffect(() => {
    if (!open) return;
    const onDocClick = (e) => {
      if (popupRef.current && popupRef.current.contains(e.target)) return;
      if (anchorRef?.current && anchorRef.current.contains(e.target)) return;
      onClose?.();
    };
    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    document.addEventListener('mousedown', onDocClick);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      document.removeEventListener('keydown', onKey);
    };
  }, [open, onClose, anchorRef]);

  const handleHexChange = (e) => {
    setHexInput(e.target.value);
  };

  const handleHexCommit = () => {
    const rgb = hexToRgb(hexInput);
    if (rgb) {
      const [h, s, v] = rgbToHsv(...rgb);
      setHue(h);
      setSat(s);
      setVal(v);
    } else {
      setHexInput(currentHex());
    }
  };

  if (!open) return null;

  return (
    <div className="color-picker-popup" ref={popupRef}>
      <canvas
        ref={svRef}
        width={SV_W}
        height={SV_H}
        className="color-picker-sv"
        onMouseDown={(e) => { draggingSV.current = true; svPointerToState(e); }}
        onTouchStart={(e) => { draggingSV.current = true; svPointerToState(e); }}
      />
      <canvas
        ref={hueRef}
        width={HUE_W}
        height={HUE_H}
        className="color-picker-hue"
        onMouseDown={(e) => { draggingHue.current = true; huePointerToState(e); }}
        onTouchStart={(e) => { draggingHue.current = true; huePointerToState(e); }}
      />

      <div className="color-picker-swatch" style={{ backgroundColor: currentHex() }}>
        <input
        className="color-picker-hex-input"
        style={{color: getTextColor(hexInput)}}
        type="text"
        value={hexInput}
        spellCheck={false}
        onChange={handleHexChange}
        onBlur={handleHexCommit}
        onKeyDown={(e) => { if (e.key === 'Enter') handleHexCommit(); }}
      />
      </div>
    </div>
  );
}