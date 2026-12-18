export const publicMediaPath = /^\/(?:admin_banners|recruiter_banners|recruiter_school_images)\//;

const imageFields = new Set(["banner_image", "school_image", "school_image_url", "schoolImage"]);

export function rewriteDevMedia(data, backendOrigin) {
  if (!data || typeof data !== "object") return;

  for (const [key, value] of Object.entries(data)) {
    if (imageFields.has(key) && typeof value === "string" && value.startsWith(backendOrigin + "/")) {
      const url = new URL(value);
      if (url.origin === backendOrigin && publicMediaPath.test(url.pathname)) {
        data[key] = url.pathname + url.search + url.hash;
      }
    } else if (value && typeof value === "object") {
      rewriteDevMedia(value, backendOrigin);
    }
  }
}
