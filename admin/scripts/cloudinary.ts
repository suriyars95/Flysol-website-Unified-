
import { v2 as cloudinary } from 'cloudinary';

// Configure Cloudinary
cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
});

export default cloudinary;

export interface UploadResult {
    url: string;
    public_id: string;
    format: string;
    width: number;
    height: number;
    bytes: number;
}

export async function uploadToCloudinary(file: File, folder: string = 'flysol_media'): Promise<UploadResult> {
    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    return new Promise((resolve, reject) => {
        cloudinary.uploader.upload_stream(
            {
                folder: folder,
                resource_type: 'auto',
            },
            (error, result) => {
                if (error) {
                    reject(error);
                    return;
                }
                if (!result) {
                    reject(new Error("Upload failed"));
                    return;
                }
                resolve({
                    url: result.secure_url,
                    public_id: result.public_id,
                    format: result.format,
                    width: result.width,
                    height: result.height,
                    bytes: result.bytes
                });
            }
        ).end(buffer);
    });
}

export async function deleteFromCloudinary(publicId: string): Promise<any> {
    return cloudinary.uploader.destroy(publicId);
}
