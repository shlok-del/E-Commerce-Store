import multer from 'multer';
export declare const upload: multer.Multer;
/**
 * Uploads a local file (from multer) to Cloudinary or keeps it local depending on config.
 * Returns the public URL of the uploaded image.
 */
export declare const uploadImage: (file: Express.Multer.File) => Promise<string>;
