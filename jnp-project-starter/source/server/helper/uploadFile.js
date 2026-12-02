const cloudinary = require("cloudinary").v2;
const { randomUUID } = require("node:crypto");
const { extname } = require("node:path");

cloudinary.config({
  cloud_name: process.env.CLOUD_NAME,
  api_key: process.env.CLOUD_KEY,
  api_secret: process.env.CLOUD_SECRET,
});

module.exports = async function uploadFile(buffer, originalName) {
  if (!Buffer.isBuffer(buffer)) {
    throw new TypeError("Dữ liệu file phải là Buffer.");
  }

  // Thư viện có thể thêm hậu tố :upload:<id> vào tên file.
  const name = originalName.replace(/:upload:[a-z0-9]+$/i, "");
  const extension = extname(name);
  const safeExtension = /^\.[a-z0-9]+$/i.test(extension) ? extension : "";

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        resource_type: "raw",
        public_id: `chat-files/${randomUUID()}${safeExtension}`,
        overwrite: false,
        disable_promise: true,
      },
      (error, result) => {
        if (error) return reject(error);

        resolve({
          name,
          url: result.secure_url,
          publicId: result.public_id,
          size: result.bytes,
        });
      }
    );

    stream.on("error", reject);
    stream.end(buffer);
  });
};