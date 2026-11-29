import Image, { type ImageProps } from "next/image";

export function BlogImage({ src, ...props }: Omit<ImageProps, "src"> & { src: string }) {
  const value = src.trim();
  const local = value.startsWith("/") && !value.startsWith("//") && !value.includes("\\");
  let external = false;
  try {
    const url = new URL(value);
    external = url.protocol === "https:" || url.protocol === "http:";
  } catch {
    // Relative paths and unfinished URLs are handled below.
  }
  if (!local && !external) return null;

  return <Image {...props} src={value} unoptimized={external || value.startsWith("/api/files/")} />;
}
