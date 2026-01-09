import { Image } from "@/modules/cloud/configs/image.config";
import { CloudProvider } from "@/modules/cloud/providers/cloud.provider";
import { Injectable } from "@nestjs/common";

@Injectable()
export class CloudService {
    constructor(
        private readonly cloudProvider: CloudProvider,
    ) { }

    async uploadImage(file: Express.Multer.File, folder = 'uploads'): Promise<Image> {
        const data = await new Promise<{ secure_url: string; public_id: string }>(
            (resolve, reject) => {
                this.cloudProvider.cloud.uploader
                    .upload_stream({ folder, resource_type: 'image' }, (err, result) => {
                        if (err) return reject(err);
                        resolve({ secure_url: result!.secure_url, public_id: result!.public_id });
                    })
                    .end(file.buffer);
            },
        );

        return {
            url: data.secure_url,
            id: data.public_id
        }
    }

    async deleteImage(publicId: string): Promise<any> {
        return await this.cloudProvider.cloud.uploader.destroy(publicId);
    }
}