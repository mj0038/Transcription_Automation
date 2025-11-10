// src/hooks/usePageTitle.js
import { useEffect } from "react";

/**
 * Sets the document.title dynamically for each page.
 * 
 * Usage: usePageTitle("VerboSphere — Login")
 */
export default function usePageTitle(title) {
  useEffect(() => {
    document.title = title;
  }, [title]);
}
