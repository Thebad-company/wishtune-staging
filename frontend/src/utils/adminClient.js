const getApiBaseUrl = () => String(import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

const resolveApiUrl = (path) => {
  if (/^https?:\/\//.test(path)) {
    return path;
  }
  
  // Serve images from frontend public folder (no backend API call)
  if (path.startsWith('/api/media/images/')) {
    return path;
  }
  
  return `${getApiBaseUrl()}${path}`;
};

const defaultHeaders = {
  Accept: "application/json",
};

export const uploadAdminFile = ({ file, token, category, onProgress }) => {
  return new Promise((resolve, reject) => {
    const formData = new FormData();
    if (category) formData.append("category", category);
    formData.append("file", file);

    const xhr = new XMLHttpRequest();
    xhr.open("POST", resolveApiUrl("/api/upload"));
    xhr.setRequestHeader("Accept", "application/json");
    xhr.setRequestHeader("Authorization", `Bearer ${token}`);

    if (xhr.upload && onProgress) {
      xhr.upload.onprogress = (event) => {
        if (event.lengthComputable) {
          const percent = Math.round((event.loaded / event.total) * 100);
          onProgress(percent);
        }
      };
    }

    xhr.onload = () => {
      let data;
      try {
        data = JSON.parse(xhr.responseText);
      } catch (e) {
        data = { message: "Internal Server Error" };
      }

      if (xhr.status >= 200 && xhr.status < 300) {
        resolve(data);
      } else {
        reject(new Error(data.message || data.error?.message || "File upload failed"));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload"));
    xhr.send(formData);
  });
};

export const createAdminProduct = async ({ productData, token }) => {
  const response = await fetch(resolveApiUrl("/api/products"), {
    method: "POST",
    headers: {
      ...defaultHeaders,
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(productData),
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error?.message || "Product creation failed");
  }
  return data;
};

export const listOrders = async ({ token }) => {
  const response = await fetch(resolveApiUrl("/api/payment/list-orders"), {
    method: "GET",
    headers: {
      ...defaultHeaders,
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error?.message || "Failed to list orders");
  }
  return data;
};

export const syncOrder = async ({ orderId, token }) => {
  const response = await fetch(resolveApiUrl(`/api/payment/sync-order/${orderId}`), {
    method: "POST",
    headers: {
      ...defaultHeaders,
      Authorization: `Bearer ${token}`,
    },
  });

  const data = await response.json();
  if (!response.ok) {
    throw new Error(data.message || data.error?.message || "Failed to sync order");
  }
  return data;
};
