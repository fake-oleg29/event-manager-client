import React from "react";

interface LoadingProps {
  /** optional text message shown below spinner */
  message?: string;
  /** additional container classes */
  className?: string;
}

/**
 * Simple centered spinner with an optional label.  Used throughout
 * the app when data is being fetched and we want to give the user
 * visual feedback while the table or page is filling in.
 */
export const Loading: React.FC<LoadingProps> = ({
  message = "Loading...",
  className = "",
}) => {
  return (
    <div
      className={`flex items-center justify-center h-screen ${className}`}
    >
      <div className="text-center">
        <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mb-4"></div>
        <p className="text-gray-600">{message}</p>
      </div>
    </div>
  );
};
