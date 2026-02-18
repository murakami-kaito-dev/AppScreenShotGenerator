"use client";

interface Props {
  onClick: () => void;
  disabled?: boolean;
}

export function DownloadButton({ onClick, disabled }: Props) {
  return (
    <button
      onClick={onClick}
      disabled={disabled}
      className={`
        w-full py-3 px-6 rounded-lg font-medium text-white
        transition-colors duration-200
        ${disabled
          ? "bg-gray-300 cursor-not-allowed"
          : "bg-blue-600 hover:bg-blue-700 active:bg-blue-800"
        }
      `}
    >
      PNGダウンロード
    </button>
  );
}
