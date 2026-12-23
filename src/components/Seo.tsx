import { useEffect, useMemo } from "react";
import { useLocation } from "react-router-dom";
import { applySeoMetadata, getRouteSeo, type SeoMetadata } from "@/lib/seo";

export function RouteSeo() {
  const { pathname } = useLocation();
  const metadata = useMemo(() => getRouteSeo(pathname), [pathname]);

  useSeo(metadata);
  return null;
}

export function useSeo(metadata: SeoMetadata | null) {
  useEffect(() => {
    if (metadata) applySeoMetadata(metadata);
  }, [metadata]);
}
