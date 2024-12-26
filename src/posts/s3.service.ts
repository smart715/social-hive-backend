import { Injectable, BadRequestException } from '@nestjs/common';
import { S3 } from '@aws-sdk/client-s3';
import { ConfigService } from '@nestjs/config';
import ffmpeg from 'fluent-ffmpeg';
import sharp from 'sharp';

@Injectable()
export class S3Service {
    private s3: S3;

    constructor(private configService: ConfigService) {
			/** aws s3 configuration. */
			this.s3 = new S3({
				region: this.configService.get('AWS_S3_REGION'),
				credentials: {
					accessKeyId: this.configService.get('AWS_S3_ACCESS_KEY_ID'),
					secretAccessKey: this.configService.get('AWS_S3_SECRET_ACCESS_KEY'),
				},
			});
    }

    async uploadFileToS3(file: Express.Multer.File): Promise<string> {
			const bucketName = this.configService.get('AWS_S3_BUCKET_NAME');
			const key = `${Date.now()}-${file.originalname}`;
			const params = {
				Bucket: bucketName,
				Key: key,
				Body: file.buffer,
				ContentType: file.mimetype,
			};

			try {
				const result = await this.s3.putObject(params);
				return `https://${bucketName}.s3.${this.configService.get(
						'AWS_S3_REGION',
				)}.amazonaws.com/${key}`;
			} catch (err) {
				throw new BadRequestException(`Failed to upload file: ${err.message}`);
			}
    }

		/** getting video duration using ffmpeg package */
    async getVideoDuration(file: Express.Multer.File): Promise<number> {
        return new Promise((resolve, reject) => {
            // Set path to ffmpeg and ffprobe binaries if needed
            ffmpeg.setFfmpegPath('/usr/bin/ffmpeg');  // Replace with actual path
            ffmpeg.setFfprobePath('/usr/bin/ffprobe');  // Replace with actual path
            const tempFilePath = `/tmp/${Date.now()}-${file.originalname}`;

            // Write the file to a temporary location for FFmpeg processing
            const fs = require('fs');
            fs.writeFileSync(tempFilePath, file.buffer);

            ffmpeg.ffprobe(tempFilePath, (err, metadata) => {
                if (err) {
                    fs.unlinkSync(tempFilePath);
                    return reject(err);
                }
                const duration = metadata.format.duration; // Duration in seconds
                fs.unlinkSync(tempFilePath); // Clean up temp file
                resolve(duration);
            });
        });
    }

		/** validating the image dimension */
    async validateImageDimensions(fileBuffer: Buffer): Promise<void> {
        const metadata = await sharp(fileBuffer).metadata();
        const { width, height } = metadata;

        const allowedDimensions = [
            { width: 1080, height: 1080 }, // Square
            { width: 1200, height: 627 }, // Landscape
            { width: 627, height: 1200 }, // Portrait
        ];

				/** check if the image dimension is matched with allowed ones */
        const isValid = allowedDimensions.some(
            (dim) => dim.width === width && dim.height === height,
        );

        if (!isValid) {
            throw new BadRequestException(
                `Invalid image dimensions. Allowed dimensions are: 
                1080x1080 (square), 1200x627 (landscape), 627x1200 (portrait).`,
            );
        }
    }
}
