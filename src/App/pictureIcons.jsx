export function PictureIcon({ name }) {
  const common = {
    viewBox: "0 0 48 48",
    width: "56",
    height: "56",
    "aria-hidden": "true",
    focusable: "false",
  };
  if (name === "palette" || name === "arts") {
    return (
      <svg {...common}>
        <path
          d="M14 32c0-11 6-20 16-20 9 0 14 7 14 15 0 3-2 5-5 5h-5c-2 0-3 2-2 4 1 4-2 7-6 7-7 0-12-5-12-11z"
          fill="#e8b07a"
        />
        <circle cx="20" cy="18" r="2.6" fill="#e24b4b" />
        <circle cx="28" cy="15" r="2.6" fill="#f2c14e" />
        <circle cx="34" cy="21" r="2.6" fill="#3d7dff" />
        <circle cx="30" cy="28" r="2.6" fill="#2eaa5a" />
      </svg>
    );
  }
  if (name === "flask" || name === "learn" || name === "education") {
    return (
      <svg {...common}>
        <g transform="rotate(-38 24 24)">
          <rect x="20" y="6" width="8" height="6" rx="2" fill="#d7dde6" />
          <rect
            x="21.2"
            y="11"
            width="5.6"
            height="22"
            rx="2.8"
            fill="#e7fbf4"
            stroke="#9aa3ad"
            strokeWidth="1.2"
          />
          <rect
            x="21.6"
            y="20"
            width="4.8"
            height="12"
            rx="2.4"
            fill="#2fbe6a"
          />
          <circle cx="24" cy="18" r="1" fill="#b7c4ce" />
        </g>
      </svg>
    );
  }
  if (name === "tent" || name === "camps") {
    return (
      <svg {...common}>
        <path d="M6 38 24 8l18 30H6z" fill="#e07a45" />
        <path d="M24 38V20" stroke="#f6d3b0" strokeWidth="2.2" />
        <path d="M17 38c0-4.2 3-8 7-8s7 3.8 7 8" fill="#f6c9a4" />
        <path
          d="M33 14c2.4-3.2 6-4.2 8.2-3-1.2 3.4-3.6 5.4-7 5.4-1.2 0-1.8-1.2-1.2-2.4z"
          fill="#2f8f4e"
        />
      </svg>
    );
  }
  if (name === "note" || name === "music") {
    return (
      <svg {...common}>
        <path
          d="M18 36V16l18-4v16"
          fill="none"
          stroke="#2a2458"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        <ellipse cx="14.5" cy="36" rx="5.2" ry="4" fill="#2a2458" />
        <ellipse cx="32.5" cy="29" rx="5.2" ry="4" fill="#2a2458" />
      </svg>
    );
  }
  if (name === "robot" || name === "stem") {
    return (
      <svg {...common}>
        <rect x="22" y="5" width="4" height="5" rx="1.4" fill="#7d8b98" />
        <circle cx="24" cy="4.5" r="2.2" fill="#3d7dff" />
        <rect
          x="12"
          y="10"
          width="24"
          height="18"
          rx="5"
          fill="#d7e4f2"
          stroke="#5d6b78"
          strokeWidth="1.4"
        />
        <circle cx="18.5" cy="18" r="2.3" fill="#1c1c1c" />
        <circle cx="29.5" cy="18" r="2.3" fill="#1c1c1c" />
        <rect x="18" y="22.5" width="12" height="2.2" rx="1.1" fill="#3d7dff" />
        <rect
          x="16"
          y="29"
          width="16"
          height="12"
          rx="3"
          fill="#8fb4d9"
          stroke="#5d6b78"
          strokeWidth="1.3"
        />
        <rect x="20.5" y="32" width="7" height="5" rx="1.2" fill="#e7f4f8" />
        <rect x="7" y="30" width="8" height="3.2" rx="1.6" fill="#7d8b98" />
        <rect x="33" y="30" width="8" height="3.2" rx="1.6" fill="#7d8b98" />
      </svg>
    );
  }
  if (name === "sun" || name === "recreation") {
    return (
      <svg {...common}>
        <circle
          cx="24"
          cy="24"
          r="8"
          fill="#f6c445"
          stroke="#e09a16"
          strokeWidth="1.4"
        />
        <path
          d="M24 6v5.5M24 36.5V42M6 24h5.5M36.5 24H42M10.2 10.2l3.9 3.9M33.9 33.9l3.9 3.9M37.8 10.2l-3.9 3.9M14.1 33.9l-3.9 3.9"
          stroke="#e09a16"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (name === "lion" || name === "attractions") {
    return (
      <svg {...common}>
        <circle cx="16" cy="16" r="4.2" fill="#e08a32" />
        <circle cx="32" cy="15" r="4.2" fill="#e08a32" />
        <circle cx="12" cy="26" r="3.8" fill="#e08a32" />
        <circle cx="36" cy="26" r="3.8" fill="#e08a32" />
        <circle cx="18" cy="35" r="3.6" fill="#e08a32" />
        <circle cx="30" cy="35" r="3.6" fill="#e08a32" />
        <circle cx="24" cy="24" r="10" fill="#f0a44a" />
        <circle cx="20.2" cy="23" r="1.5" fill="#3a2a1a" />
        <circle cx="27.8" cy="23" r="1.5" fill="#3a2a1a" />
        <path
          d="M21.5 28.2c.8 1.1 1.6 1.6 2.5 1.6s1.7-.5 2.5-1.6"
          fill="none"
          stroke="#3a2a1a"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>
    );
  }
  if (name === "party" || name === "events") {
    return (
      <svg {...common}>
        <path d="M16 40 30 10l12 9L22 42z" fill="#f2c14e" />
        <path
          d="M21 34 36 16"
          stroke="#e25b8a"
          strokeWidth="2.4"
          strokeLinecap="round"
        />
        <path
          d="M19 28 33 14"
          stroke="#5b8def"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="14" cy="14" r="2.2" fill="#5b8def" />
        <circle cx="40" cy="12" r="1.8" fill="#e25b8a" />
        <circle cx="38" cy="22" r="1.5" fill="#3dbe86" />
        <circle cx="12" cy="22" r="1.4" fill="#f2c14e" />
      </svg>
    );
  }
  if (name === "tree" || name === "outdoors") {
    return (
      <svg {...common}>
        <rect x="21" y="30" width="6" height="11" rx="1.4" fill="#8a5a32" />
        <circle cx="24" cy="20" r="11" fill="#3daa5c" />
        <circle cx="15" cy="23" r="7" fill="#2f8f4e" />
        <circle cx="33" cy="23" r="7" fill="#57c272" />
      </svg>
    );
  }
  if (name === "book" || name === "reading") {
    return (
      <svg {...common}>
        <path
          d="M6 14c5-3 9-3 14 1v22c-5-3-9-3-14-1V14z"
          fill="#fff4e4"
          stroke="#b57412"
          strokeWidth="1.6"
        />
        <path
          d="M42 14c-5-3-9-3-14 1v22c5-3 9-3 14-1V14z"
          fill="#f3e2c0"
          stroke="#b57412"
          strokeWidth="1.6"
        />
      </svg>
    );
  }
  return (
    <svg {...common}>
      <circle
        cx="24"
        cy="24"
        r="15.5"
        fill="#f4f6f8"
        stroke="#1c1c1c"
        strokeWidth="1.8"
      />
      <path d="M24 13.2 28.8 16.6 27 22.4h-6L19.2 16.6Z" fill="#1c1c1c" />
      <path
        d="M24 8.2v5M19.2 16.6 12.6 14.2M28.8 16.6 35.4 14.2M21 22.4 16.2 28.8M27 22.4 31.8 28.8M24 22.4v8.6"
        fill="none"
        stroke="#1c1c1c"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
      <path
        d="M12.4 22.8c2.4 1.4 4 3.4 4.6 6M35.6 22.8c-2.4 1.4-4 3.4-4.6 6M16.4 34.6c2.2 1.6 4.6 2.4 7.6 2.4s5.4-.8 7.6-2.4"
        fill="none"
        stroke="#1c1c1c"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}
