import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { v2 as cloudinary } from 'cloudinary';

// Ensure the local uploads directory exists
const uploadDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Multer Disk Storage Configuration (Local Fallback)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
  },
});

// File filter to accept images only
const fileFilter = (req: any, file: any, cb: any) => {
  if (file.mimetype.startsWith('image/')) {
    cb(null, true);
  } else {
    cb(new Error('Only image files are allowed!'), false);
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

// Configure Cloudinary if URL is available
const cloudinaryUrl = process.env.CLOUDINARY_URL;
let isCloudinaryConfigured = false;

if (cloudinaryUrl) {
  try {
    // Cloudinary URL format: cloudinary://api_key:api_secret@cloud_name
    const match = cloudinaryUrl.match(/cloudinary:\/\/([^:]+):([^@]+)@(.+)/);
    if (match) {
      cloudinary.config({
        cloud_name: match[3],
        api_key: match[1],
        api_secret: match[2],
        secure: true,
      });
      isCloudinaryConfigured = true;
      console.log('Cloudinary successfully configured for image uploads.');
    }
  } catch (error) {
    console.error('Error parsing CLOUDINARY_URL, falling back to local storage:', error);
  }
}

/**
 * Uploads a local file (from multer) to Cloudinary or keeps it local depending on config.
 * Returns the public URL of the uploaded image.
 */
export const uploadImage = async (file: Express.Multer.File): Promise<string> => {
  if (isCloudinaryConfigured) {
    try {
      const result = await cloudinary.uploader.upload(file.path, {
        folder: 'thirenex_ecommerce',
      });
      // Delete local temporary file
      if (fs.existsSync(file.path)) {
        fs.unlinkSync(file.path);
      }
      return result.secure_url;
    } catch (error) {
      console.error('Cloudinary upload failed, falling back to local file URL:', error);
      // Fallback to local url if upload fails
    }
  }

  // Local URL Fallback
  const port = process.env.PORT || 5000;
  const baseUrl = process.env.NEXT_PUBLIC_API_URL || `http://localhost:${port}`;
  return `${baseUrl}/uploads/${file.filename}`;
};
