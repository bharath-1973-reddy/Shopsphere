import { v2 as cloudinary } from 'cloudinary';

let configured = false;

export const isCloudinaryReady = () =>
  Boolean(
    process.env.CLOUDINARY_CLOUD_NAME &&
      process.env.CLOUDINARY_API_KEY &&
      process.env.CLOUDINARY_API_SECRET
  );

const client = () => {
  if (!configured) {
    cloudinary.config({
      cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
      api_key: process.env.CLOUDINARY_API_KEY,
      api_secret: process.env.CLOUDINARY_API_SECRET,
      secure: true,
    });
    configured = true;
  }
  return cloudinary;
};

// Multer keeps the file in memory as a Buffer; we stream it straight to Cloudinary
// so nothing is written to the server's disk (important on hosts like Render).
export const uploadBuffer = (buffer, folder = 'shopsphere/products') =>
  new Promise((resolve, reject) => {
    client()
      .uploader.upload_stream(
        {
          folder,
          resource_type: 'image',
          transformation: [{ width: 1200, height: 1200, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
        },
        (err, result) => (err ? reject(err) : resolve(result))
      )
      .end(buffer);
  });

export const deleteImage = (publicId) => client().uploader.destroy(publicId);
