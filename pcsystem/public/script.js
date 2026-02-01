console.log("script loaded");

async function api(url, data = null, type = "POST") {
  const options = { method: type, headers: {} };
  
  if (!(data instanceof FormData)) {
    options.headers["Content-Type"] = "application/json";
    options.body = JSON.stringify(data);
  } else {
    options.body = data;
  }

  const res = await fetch(url, options);
  return await res.json();
}
