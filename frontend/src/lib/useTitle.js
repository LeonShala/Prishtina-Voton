import { useEffect } from "react";

// Titulli i faqes ne skeden e shfletuesit
export default function useTitle(title) {
  useEffect(() => {
    document.title = title ? `${title} | Prishtina Voton` : "Prishtina Voton";
  }, [title]);
}
