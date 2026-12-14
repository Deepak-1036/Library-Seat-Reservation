export function LoadingState({ message = "Loading..." }) {
  return (
    <div
      style={{
        padding: "28px 18px",
        textAlign: "center",
        color: "#6c6a85",
        background: "#ffffff",
        border: "1px solid #ece9f7",
        borderRadius: "10px",
        fontSize: "14px"
      }}
    >
      ⏳ {message}
    </div>
  );
}

export function ErrorBanner({ message, onRetry }) {
  if (!message) return null;
  return (
    <div
      style={{
        padding: "12px 16px",
        marginBottom: "16px",
        background: "#fef2f2",
        color: "#b91c1c",
        border: "1px solid #fecaca",
        borderRadius: "8px",
        fontSize: "13px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px"
      }}
    >
      <span>⚠️ {message}</span>
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          style={{
            background: "#ffffff",
            color: "#b91c1c",
            border: "1px solid #fca5a5",
            padding: "5px 12px",
            borderRadius: "6px",
            fontSize: "12px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          Retry
        </button>
      )}
    </div>
  );
}

export function SuccessBanner({ message, onClose }) {
  if (!message) return null;
  return (
    <div
      style={{
        padding: "12px 16px",
        marginBottom: "16px",
        background: "#f0fdf4",
        color: "#15803d",
        border: "1px solid #bbf7d0",
        borderRadius: "8px",
        fontSize: "13px",
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
        gap: "12px"
      }}
    >
      <span>✓ {message}</span>
      {onClose && (
        <button
          type="button"
          onClick={onClose}
          style={{
            background: "transparent",
            border: "none",
            color: "#15803d",
            cursor: "pointer",
            fontWeight: "bold"
          }}
        >
          ✕
        </button>
      )}
    </div>
  );
}
